"""Pydantic-схемы для валидации входных данных и сериализации ответов."""
from datetime import datetime

from pydantic import BaseModel, EmailStr, ConfigDict, Field


# ----- Категории -----
class CategoryOut(BaseModel):
    id: int
    name: str
    slug: str
    description: str = ""
    icon: str = ""
    model_config = ConfigDict(from_attributes=True)


class CategoryCreate(BaseModel):
    name: str = Field(min_length=2)
    description: str = ""
    icon: str = ""


# ----- Товары -----
class ProductOut(BaseModel):
    id: int
    name: str
    slug: str
    description: str = ""
    price: float
    old_price: float = 0
    brand: str = ""
    image_url: str = ""
    stock: int = 0
    rating: float = 0
    specs: str = ""
    is_active: bool = True
    category_id: int
    category: CategoryOut | None = None
    model_config = ConfigDict(from_attributes=True)


class ProductCreate(BaseModel):
    name: str = Field(min_length=2)
    description: str = ""
    price: float = Field(gt=0)
    old_price: float = 0
    brand: str = ""
    image_url: str = ""
    stock: int = Field(default=0, ge=0)
    rating: float = Field(default=0, ge=0, le=5)
    specs: str = ""
    is_active: bool = True
    category_id: int


class ProductUpdate(BaseModel):
    name: str | None = None
    description: str | None = None
    price: float | None = Field(default=None, gt=0)
    old_price: float | None = None
    brand: str | None = None
    image_url: str | None = None
    stock: int | None = Field(default=None, ge=0)
    rating: float | None = Field(default=None, ge=0, le=5)
    specs: str | None = None
    is_active: bool | None = None
    category_id: int | None = None


class ProductList(BaseModel):
    """Постраничный ответ со списком товаров."""
    items: list[ProductOut]
    total: int
    page: int
    page_size: int


# ----- Пользователи и авторизация -----
class UserOut(BaseModel):
    id: int
    email: EmailStr
    full_name: str
    is_admin: bool
    model_config = ConfigDict(from_attributes=True)


class RegisterIn(BaseModel):
    email: EmailStr
    full_name: str = Field(min_length=2, max_length=255)
    password: str = Field(min_length=6, max_length=128)


class LoginIn(BaseModel):
    email: EmailStr
    password: str


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


# ----- Заказы -----
class OrderItemIn(BaseModel):
    product_id: int
    quantity: int = Field(ge=1, le=99)


class OrderCreate(BaseModel):
    customer_name: str = Field(min_length=2, max_length=255)
    phone: str = Field(min_length=5, max_length=40)
    address: str = Field(min_length=5, max_length=500)
    comment: str = ""
    items: list[OrderItemIn] = Field(min_length=1)


class OrderItemOut(BaseModel):
    id: int
    product_id: int
    product_name: str
    price: float
    quantity: int
    model_config = ConfigDict(from_attributes=True)


class OrderOut(BaseModel):
    id: int
    customer_name: str
    phone: str
    address: str
    comment: str = ""
    status: str
    total: float
    created_at: datetime
    items: list[OrderItemOut] = []
    model_config = ConfigDict(from_attributes=True)


class OrderStatusUpdate(BaseModel):
    status: str


# ----- Статистика для админ-панели -----
class AdminStats(BaseModel):
    products: int
    orders: int
    users: int
    revenue: float
    orders_new: int
