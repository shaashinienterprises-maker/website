import uuid
from datetime import datetime, timezone
from typing import List, Literal

from pydantic import BaseModel, Field

Section = Literal["stationery", "toys", "snacks"]


class ProductIn(BaseModel):
    name: str = Field(min_length=2, max_length=160)
    section: Section
    category: str = Field(min_length=1)
    brand: str = Field(min_length=1)
    price: float = Field(gt=0)
    mrp: float = Field(gt=0)
    image: str = Field(min_length=1)
    images: List[str] = []
    stock: int = Field(ge=0, default=50)
    description: str = ""
    highlights: List[str] = []
    tags: List[str] = []
    rating: float = Field(ge=0, le=5, default=4.5)
    reviews_count: int = Field(ge=0, default=0)


class Product(ProductIn):
    id: str = Field(default_factory=lambda: f"p-{uuid.uuid4().hex[:10]}")
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class ProductList(BaseModel):
    items: List[Product]
    total: int


class CategoryMeta(BaseModel):
    id: str
    name: str
    section: Section


class BrandMeta(BaseModel):
    name: str
    section: Section


class CatalogMeta(BaseModel):
    categories: List[CategoryMeta]
    brands: List[BrandMeta]
    max_price: float
