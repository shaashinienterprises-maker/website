import re
from typing import Optional

from fastapi import APIRouter, HTTPException, Query

from lib.catalog import CATEGORIES
from lib.db import db
from models.product import BrandMeta, CatalogMeta, CategoryMeta, Product, ProductList

router = APIRouter(prefix="/products", tags=["products"])

SORTS = {
    "popular": [("reviews_count", -1)],
    "rating": [("rating", -1)],
    "price_asc": [("price", 1)],
    "price_desc": [("price", -1)],
    "newest": [("created_at", -1)],
}


def _csv(value: Optional[str]) -> list[str]:
    return [v for v in (value or "").split(",") if v]


@router.get("", response_model=ProductList)
async def list_products(
    section: Optional[str] = None,
    category: Optional[str] = Query(None, description="comma separated"),
    brand: Optional[str] = Query(None, description="comma separated"),
    q: Optional[str] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    min_rating: Optional[float] = None,
    in_stock: bool = False,
    tag: Optional[str] = None,
    sort: str = "popular",
    limit: int = Query(60, ge=1, le=200),
    skip: int = Query(0, ge=0),
):
    filt: dict = {}
    if section:
        filt["section"] = section
    if cats := _csv(category):
        filt["category"] = {"$in": cats}
    if brands := _csv(brand):
        filt["brand"] = {"$in": brands}
    if q:
        rx = {"$regex": re.escape(q.strip()), "$options": "i"}
        filt["$or"] = [{"name": rx}, {"brand": rx}, {"category": rx}, {"tags": rx}]
    price: dict = {}
    if min_price is not None:
        price["$gte"] = min_price
    if max_price is not None:
        price["$lte"] = max_price
    if price:
        filt["price"] = price
    if min_rating:
        filt["rating"] = {"$gte": min_rating}
    if in_stock:
        filt["stock"] = {"$gt": 0}
    if tag:
        filt["tags"] = tag

    total = await db.products.count_documents(filt)
    if sort == "discount":
        pipeline = [
            {"$match": filt},
            {"$addFields": {"_disc": {"$divide": [{"$subtract": ["$mrp", "$price"]}, "$mrp"]}}},
            {"$sort": {"_disc": -1}},
            {"$skip": skip},
            {"$limit": limit},
            {"$project": {"_id": 0, "_disc": 0}},
        ]
        docs = await db.products.aggregate(pipeline).to_list(limit)
    else:
        docs = await db.products.find(filt, {"_id": 0}).sort(SORTS.get(sort, SORTS["popular"])).skip(skip).to_list(limit)
    return ProductList(items=[Product(**d) for d in docs], total=total)


@router.get("/meta", response_model=CatalogMeta)
async def catalog_meta():
    brands = await db.products.aggregate(
        [{"$group": {"_id": {"name": "$brand", "section": "$section"}}}, {"$sort": {"_id.name": 1}}]
    ).to_list(500)
    top = await db.products.find({}, {"_id": 0, "price": 1}).sort("price", -1).limit(1).to_list(1)
    return CatalogMeta(
        categories=[CategoryMeta(**c) for c in CATEGORIES],
        brands=[BrandMeta(**b["_id"]) for b in brands],
        max_price=top[0]["price"] if top else 1000,
    )


@router.get("/{product_id}", response_model=Product)
async def get_product(product_id: str):
    doc = await db.products.find_one({"id": product_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Product not found")
    return Product(**doc)
