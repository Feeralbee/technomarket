"""Маршруты заказов покупателя: оформление и просмотр своих заказов."""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload

from ..database import get_db
from ..deps import get_current_user
from .. import models, schemas

router = APIRouter(prefix="/api/orders", tags=["Заказы"])


@router.post("", response_model=schemas.OrderOut, status_code=status.HTTP_201_CREATED)
def create_order(
    data: schemas.OrderCreate,
    db: Session = Depends(get_db),
    user: models.User = Depends(get_current_user),
):
    """Оформление заказа из позиций корзины.

    Проверяет наличие товара на складе, фиксирует цену на момент покупки
    и уменьшает остаток.
    """
    order = models.Order(
        user_id=user.id,
        customer_name=data.customer_name,
        phone=data.phone,
        address=data.address,
        comment=data.comment,
        status="new",
        total=0,
    )

    total = 0.0
    for item in data.items:
        product = db.get(models.Product, item.product_id)
        if not product or not product.is_active:
            raise HTTPException(
                status.HTTP_404_NOT_FOUND, f"Товар #{item.product_id} не найден"
            )
        if product.stock < item.quantity:
            raise HTTPException(
                status.HTTP_409_CONFLICT,
                f"Недостаточно товара «{product.name}» на складе (осталось {product.stock})",
            )

        product.stock -= item.quantity
        total += product.price * item.quantity
        order.items.append(
            models.OrderItem(
                product_id=product.id,
                product_name=product.name,
                price=product.price,
                quantity=item.quantity,
            )
        )

    order.total = round(total, 2)
    db.add(order)
    db.commit()
    db.refresh(order)
    return order


@router.get("", response_model=list[schemas.OrderOut])
def my_orders(
    db: Session = Depends(get_db),
    user: models.User = Depends(get_current_user),
):
    """Список заказов текущего пользователя."""
    return (
        db.query(models.Order)
        .options(joinedload(models.Order.items))
        .filter(models.Order.user_id == user.id)
        .order_by(models.Order.id.desc())
        .all()
    )


@router.get("/{order_id}", response_model=schemas.OrderOut)
def get_order(
    order_id: int,
    db: Session = Depends(get_db),
    user: models.User = Depends(get_current_user),
):
    """Детали конкретного заказа пользователя."""
    order = db.get(models.Order, order_id)
    if not order or order.user_id != user.id:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Заказ не найден")
    return order
