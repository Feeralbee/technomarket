"""Публичные маршруты каталога: категории, товары, фильтрация и поиск."""
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import or_
from sqlalchemy.orm import Session, joinedload

from ..database import get_db
from .. import models, schemas

router = APIRouter(prefix="/api", tags=["Каталог"])


@router.get("/categories", response_model=list[schemas.CategoryOut])
def list_categories(db: Session = Depends(get_db)):
    """Список всех категорий товаров."""
    return db.query(models.Category).order_by(models.Category.id).all()


@router.get("/brands", response_model=list[str])
def list_brands(db: Session = Depends(get_db)):
    """Список уникальных брендов (для фильтра)."""
    rows = (
        db.query(models.Product.brand)
        .filter(models.Product.is_active.is_(True), models.Product.brand != "")
        .distinct()
        .order_by(models.Product.brand)
        .all()
    )
    return [r[0] for r in rows]


@router.get("/products", response_model=schemas.ProductList)
def list_products(
    db: Session = Depends(get_db),
    category: str | None = Query(None, description="slug категории"),
    brand: str | None = Query(None),
    search: str | None = Query(None, description="поиск по названию/описанию"),
    min_price: float | None = Query(None, ge=0),
    max_price: float | None = Query(None, ge=0),
    sort: str = Query("popular", description="popular|price_asc|price_desc|new|rating"),
    page: int = Query(1, ge=1),
    page_size: int = Query(12, ge=1, le=60),
):
    """Постраничный каталог товаров с фильтрами, поиском и сортировкой."""
    q = (
        db.query(models.Product)
        .options(joinedload(models.Product.category))
        .filter(models.Product.is_active.is_(True))
    )

    if category:
        cat = db.query(models.Category).filter(models.Category.slug == category).first()
        if cat:
            q = q.filter(models.Product.category_id == cat.id)
        else:
            # неизвестная категория — пустой результат
            q = q.filter(models.Product.id == -1)

    if brand:
        q = q.filter(models.Product.brand == brand)

    if search:
        pattern = f"%{search.strip()}%"
        q = q.filter(
            or_(
                models.Product.name.ilike(pattern),
                models.Product.description.ilike(pattern),
                models.Product.brand.ilike(pattern),
            )
        )

    if min_price is not None:
        q = q.filter(models.Product.price >= min_price)
    if max_price is not None:
        q = q.filter(models.Product.price <= max_price)

    # Сортировка
    if sort == "price_asc":
        q = q.order_by(models.Product.price.asc())
    elif sort == "price_desc":
        q = q.order_by(models.Product.price.desc())
    elif sort == "new":
        q = q.order_by(models.Product.id.desc())
    elif sort == "rating":
        q = q.order_by(models.Product.rating.desc())
    else:  # popular — по убыванию рейтинга и наличию
        q = q.order_by(models.Product.rating.desc(), models.Product.id.asc())

    total = q.count()
    items = q.offset((page - 1) * page_size).limit(page_size).all()
    return schemas.ProductList(items=items, total=total, page=page, page_size=page_size)


@router.get("/products/{product_id}", response_model=schemas.ProductOut)
def get_product(product_id: int, db: Session = Depends(get_db)):
    """Карточка одного товара."""
    product = (
        db.query(models.Product)
        .options(joinedload(models.Product.category))
        .filter(models.Product.id == product_id)
        .first()
    )
    if not product or not product.is_active:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Товар не найден")
    return product
