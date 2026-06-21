"""Маршруты администратора: управление товарами, заказами, статистика."""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func
from sqlalchemy.orm import Session, joinedload

from ..database import get_db
from ..deps import get_current_admin
from ..utils import slugify
from .. import models, schemas

router = APIRouter(prefix="/api/admin", tags=["Администрирование"], dependencies=[Depends(get_current_admin)])


# ----- Статистика -----
@router.get("/stats", response_model=schemas.AdminStats)
def stats(db: Session = Depends(get_db)):
    """Сводные показатели для дашборда."""
    revenue = (
        db.query(func.coalesce(func.sum(models.Order.total), 0.0))
        .filter(models.Order.status != "cancelled")
        .scalar()
    )
    return schemas.AdminStats(
        products=db.query(models.Product).count(),
        orders=db.query(models.Order).count(),
        users=db.query(models.User).count(),
        revenue=round(float(revenue), 2),
        orders_new=db.query(models.Order).filter(models.Order.status == "new").count(),
    )


# ----- Товары -----
@router.get("/products", response_model=list[schemas.ProductOut])
def admin_list_products(db: Session = Depends(get_db)):
    """Все товары, включая снятые с продажи."""
    return (
        db.query(models.Product)
        .options(joinedload(models.Product.category))
        .order_by(models.Product.id.desc())
        .all()
    )


@router.post("/products", response_model=schemas.ProductOut, status_code=status.HTTP_201_CREATED)
def create_product(data: schemas.ProductCreate, db: Session = Depends(get_db)):
    """Добавление нового товара."""
    if not db.get(models.Category, data.category_id):
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Категория не найдена")
    product = models.Product(**data.model_dump(), slug=slugify(data.name))
    db.add(product)
    db.commit()
    db.refresh(product)
    return product


@router.put("/products/{product_id}", response_model=schemas.ProductOut)
def update_product(product_id: int, data: schemas.ProductUpdate, db: Session = Depends(get_db)):
    """Редактирование товара (изменяются только переданные поля)."""
    product = db.get(models.Product, product_id)
    if not product:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Товар не найден")

    changes = data.model_dump(exclude_unset=True)
    if "category_id" in changes and not db.get(models.Category, changes["category_id"]):
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Категория не найдена")
    for field, value in changes.items():
        setattr(product, field, value)
    if "name" in changes:
        product.slug = slugify(product.name)

    db.commit()
    db.refresh(product)
    return product


@router.delete("/products/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_product(product_id: int, db: Session = Depends(get_db)):
    """Удаление товара из каталога."""
    product = db.get(models.Product, product_id)
    if not product:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Товар не найден")
    db.delete(product)
    db.commit()


# ----- Категории -----
@router.post("/categories", response_model=schemas.CategoryOut, status_code=status.HTTP_201_CREATED)
def create_category(data: schemas.CategoryCreate, db: Session = Depends(get_db)):
    """Создание категории."""
    category = models.Category(
        name=data.name,
        slug=slugify(data.name),
        description=data.description,
        icon=data.icon,
    )
    db.add(category)
    db.commit()
    db.refresh(category)
    return category


# ----- Заказы -----
@router.get("/orders", response_model=list[schemas.OrderOut])
def admin_list_orders(db: Session = Depends(get_db)):
    """Все заказы магазина."""
    return (
        db.query(models.Order)
        .options(joinedload(models.Order.items))
        .order_by(models.Order.id.desc())
        .all()
    )


@router.patch("/orders/{order_id}", response_model=schemas.OrderOut)
def update_order_status(order_id: int, data: schemas.OrderStatusUpdate, db: Session = Depends(get_db)):
    """Изменение статуса заказа."""
    if data.status not in models.ORDER_STATUSES:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Недопустимый статус")
    order = db.get(models.Order, order_id)
    if not order:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Заказ не найден")
    order.status = data.status
    db.commit()
    db.refresh(order)
    return order
