from datetime import datetime, timezone
from typing import List

from fastapi import APIRouter, Depends, HTTPException

from lib.auth import require_admin
from lib.db import db
from models.order import AdminStats, Order, StatusEvent, StatusUpdate
from models.product import Product, ProductIn

router = APIRouter(prefix="/admin", tags=["admin"], dependencies=[Depends(require_admin)])


@router.get("/stats", response_model=AdminStats)
async def stats():
    agg = await db.orders.aggregate(
        [{"$match": {"status": {"$ne": "cancelled"}}}, {"$group": {"_id": None, "rev": {"$sum": "$total"}}}]
    ).to_list(1)
    return AdminStats(
        products=await db.products.count_documents({}),
        orders=await db.orders.count_documents({}),
        revenue=round(agg[0]["rev"], 2) if agg else 0,
        pending=await db.orders.count_documents({"status": {"$nin": ["delivered", "cancelled"]}}),
        low_stock=await db.products.count_documents({"stock": {"$lt": 10}}),
    )


@router.post("/products", response_model=Product)
async def create_product(body: ProductIn):
    product = Product(**body.model_dump())
    await db.products.insert_one(product.model_dump())
    return product


@router.put("/products/{product_id}", response_model=Product)
async def update_product(product_id: str, body: ProductIn):
    res = await db.products.update_one({"id": product_id}, {"$set": body.model_dump()})
    if res.matched_count == 0:
        raise HTTPException(status_code=404, detail="Product not found")
    return Product(**(await db.products.find_one({"id": product_id}, {"_id": 0})))


@router.delete("/products/{product_id}")
async def delete_product(product_id: str):
    res = await db.products.delete_one({"id": product_id})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Product not found")
    return {"ok": True}


@router.get("/orders", response_model=List[Order])
async def all_orders():
    docs = await db.orders.find({}, {"_id": 0}).sort("created_at", -1).to_list(500)
    return [Order(**d) for d in docs]


@router.patch("/orders/{order_id}/status", response_model=Order)
async def update_status(order_id: str, body: StatusUpdate):
    doc = await db.orders.find_one({"id": order_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Order not found")
    if doc["status"] != body.status:
        event = StatusEvent(status=body.status, at=datetime.now(timezone.utc)).model_dump()
        await db.orders.update_one({"id": order_id}, {"$set": {"status": body.status}, "$push": {"status_history": event}})
    return Order(**(await db.orders.find_one({"id": order_id}, {"_id": 0})))
