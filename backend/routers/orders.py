import random
from datetime import datetime, timezone
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException

from lib.auth import get_current_user
from lib.catalog import DELIVERY_FEE, FREE_DELIVERY_MIN
from lib.db import db
from models.order import CartItemIn, Order, OrderCreate, OrderItem, Quote, QuoteIn, StatusEvent
from models.user import UserOut

router = APIRouter(tags=["orders"])


def _apply_coupon(code: Optional[str], subtotal: float) -> tuple[float, Optional[str], Optional[str]]:
    if not code:
        return 0.0, None, None
    c = code.strip().upper()
    if c == "FIRST10":
        return round(min(subtotal * 0.10, 150), 2), c, "10% off applied (max ₹150)"
    if c == "SNACK50":
        if subtotal >= 299:
            return 50.0, c, "₹50 off applied"
        return 0.0, None, "SNACK50 needs a cart of ₹299 or more"
    if c == "SCHOOL20":
        if subtotal >= 799:
            return round(subtotal * 0.20, 2), c, "20% Back-to-School discount applied"
        return 0.0, None, "SCHOOL20 needs a cart of ₹799 or more"
    return 0.0, None, "Invalid coupon code"


async def build_quote(items: List[CartItemIn], coupon: Optional[str]) -> Quote:
    ids = [i.product_id for i in items]
    docs = {d["id"]: d for d in await db.products.find({"id": {"$in": ids}}, {"_id": 0}).to_list(200)}
    priced: List[OrderItem] = []
    for i in items:
        d = docs.get(i.product_id)
        if not d:
            raise HTTPException(status_code=404, detail=f"Product {i.product_id} not found")
        priced.append(
            OrderItem(product_id=d["id"], name=d["name"], image=d["image"], price=d["price"], mrp=d["mrp"], quantity=i.quantity)
        )
    subtotal = round(sum(p.price * p.quantity for p in priced), 2)
    mrp_total = round(sum(p.mrp * p.quantity for p in priced), 2)
    discount, applied, msg = _apply_coupon(coupon, subtotal)
    delivery = 0.0 if subtotal >= FREE_DELIVERY_MIN else float(DELIVERY_FEE)
    return Quote(
        items=priced,
        subtotal=subtotal,
        mrp_total=mrp_total,
        delivery_fee=delivery,
        discount=discount,
        total=round(subtotal - discount + delivery, 2),
        coupon_applied=applied,
        coupon_message=msg,
    )


@router.post("/cart/quote", response_model=Quote)
async def quote(body: QuoteIn):
    return await build_quote(body.items, body.coupon)


@router.post("/orders", response_model=Order)
async def create_order(body: OrderCreate, user: UserOut = Depends(get_current_user)):
    q = await build_quote(body.items, body.coupon)
    # reserve stock atomically per line; roll back on failure
    reserved: list[tuple[str, int]] = []
    for it in q.items:
        res = await db.products.update_one(
            {"id": it.product_id, "stock": {"$gte": it.quantity}}, {"$inc": {"stock": -it.quantity}}
        )
        if res.modified_count == 0:
            for pid, qty in reserved:
                await db.products.update_one({"id": pid}, {"$inc": {"stock": qty}})
            raise HTTPException(status_code=409, detail=f"'{it.name}' doesn't have enough stock")
        reserved.append((it.product_id, it.quantity))

    now = datetime.now(timezone.utc)
    order = Order(
        order_number=f"SHA-{random.randint(100000, 999999)}",
        user_id=user.user_id,
        customer_email=user.email,
        items=q.items,
        address=body.address,
        payment_method=body.payment_method,
        subtotal=q.subtotal,
        delivery_fee=q.delivery_fee,
        discount=q.discount,
        total=q.total,
        coupon=q.coupon_applied,
        status="placed",
        status_history=[StatusEvent(status="placed", at=now)],
        created_at=now,
    )
    await db.orders.insert_one(order.model_dump())
    return order


@router.get("/orders", response_model=List[Order])
async def my_orders(user: UserOut = Depends(get_current_user)):
    docs = await db.orders.find({"user_id": user.user_id}, {"_id": 0}).sort("created_at", -1).to_list(200)
    return [Order(**d) for d in docs]


@router.get("/orders/track/{order_number}", response_model=Order)
async def track_order(order_number: str):
    doc = await db.orders.find_one({"order_number": order_number.strip().upper().lstrip("#")}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="No order found with that ID")
    order = Order(**doc)
    # public endpoint: mask contact details
    order.address.phone = order.address.phone[:2] + "******" + order.address.phone[-2:]
    order.customer_email = ""
    order.user_id = ""
    return order


@router.post("/orders/{order_id}/cancel", response_model=Order)
async def cancel_order(order_id: str, user: UserOut = Depends(get_current_user)):
    doc = await db.orders.find_one({"id": order_id, "user_id": user.user_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Order not found")
    if doc["status"] not in ("placed", "packed"):
        raise HTTPException(status_code=400, detail="Order can no longer be cancelled")
    event = StatusEvent(status="cancelled", at=datetime.now(timezone.utc)).model_dump()
    await db.orders.update_one({"id": order_id}, {"$set": {"status": "cancelled"}, "$push": {"status_history": event}})
    for it in doc["items"]:
        await db.products.update_one({"id": it["product_id"]}, {"$inc": {"stock": it["quantity"]}})
    return Order(**(await db.orders.find_one({"id": order_id}, {"_id": 0})))
