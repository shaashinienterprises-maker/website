import uuid
from datetime import datetime, timezone
from typing import List, Literal, Optional

from pydantic import BaseModel, Field

OrderStatus = Literal["placed", "packed", "shipped", "out_for_delivery", "delivered", "cancelled"]
PaymentMethod = Literal["cod", "upi"]


class CartItemIn(BaseModel):
    product_id: str
    quantity: int = Field(ge=1, le=50)


class OrderItem(BaseModel):
    product_id: str
    name: str
    image: str
    price: float
    mrp: float
    quantity: int


class Address(BaseModel):
    full_name: str = Field(min_length=2)
    phone: str = Field(min_length=10, max_length=15)
    line1: str = Field(min_length=3)
    line2: Optional[str] = None
    city: str = Field(min_length=2)
    state: str = Field(min_length=2)
    pincode: str = Field(min_length=6, max_length=6)


class QuoteIn(BaseModel):
    items: List[CartItemIn] = Field(min_length=1)
    coupon: Optional[str] = None


class Quote(BaseModel):
    items: List[OrderItem]
    subtotal: float
    mrp_total: float
    delivery_fee: float
    discount: float
    total: float
    coupon_applied: Optional[str] = None
    coupon_message: Optional[str] = None


class OrderCreate(QuoteIn):
    address: Address
    payment_method: PaymentMethod = "cod"


class StatusEvent(BaseModel):
    status: OrderStatus
    at: datetime


class Order(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    order_number: str
    user_id: str
    customer_email: str = ""
    items: List[OrderItem]
    address: Address
    payment_method: PaymentMethod
    subtotal: float
    delivery_fee: float
    discount: float
    total: float
    coupon: Optional[str] = None
    status: OrderStatus = "placed"
    status_history: List[StatusEvent] = []
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class StatusUpdate(BaseModel):
    status: OrderStatus


class AdminStats(BaseModel):
    products: int
    orders: int
    revenue: float
    pending: int
    low_stock: int
