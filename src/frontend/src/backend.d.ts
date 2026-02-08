import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Detail {
    id: ProductId;
    mrp?: number;
    published: boolean;
    name: string;
    description: string;
    seller: Principal;
    stock: bigint;
    category: ProductCategory;
    price: number;
    images: Array<ProductImage>;
}
export type ProductImage = string;
export type ProductId = string;
export interface CartItem {
    productId: ProductId;
    quantity: bigint;
}
export interface OrderDetail {
    id: OrderId;
    status: OrderStatus;
    taxes: number;
    deliveryCharge: number;
    createdAt: bigint;
    productId: ProductId;
    productName: string;
    seller: Principal;
    quantity: bigint;
    buyer: Principal;
    totalPrice: number;
}
export type ProductCategory = string;
export type OrderId = string;
export interface UserProfile {
    name: string;
    storeProfile?: {
        storeName: string;
        storeDescription: string;
    };
    activeRole: Variant_Buyer_Seller;
}
export enum OrderStatus {
    Delivered = "Delivered",
    Confirmed = "Confirmed",
    Cancelled = "Cancelled",
    Shipped = "Shipped",
    Pending = "Pending"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export enum Variant_Buyer_Seller {
    Buyer = "Buyer",
    Seller = "Seller"
}
export interface backendInterface {
    addToCart(productId: ProductId, quantity: bigint): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    cancelOrder(orderId: OrderId): Promise<void>;
    clearCart(): Promise<void>;
    createOrder(productId: ProductId, quantity: bigint, deliveryCharge: number, taxes: number): Promise<OrderId>;
    createProduct(name: string, description: string, price: number, stock: bigint, category: ProductCategory, images: Array<ProductImage>, mrp: number | null): Promise<ProductId>;
    createProfile(name: string, activeRole: Variant_Buyer_Seller, storeProfile: {
        storeName: string;
        storeDescription: string;
    } | null): Promise<void>;
    deleteProduct(id: ProductId): Promise<void>;
    getAllProducts(): Promise<Array<Detail>>;
    getBuyerOrders(): Promise<Array<OrderDetail>>;
    getCallerProfile(): Promise<UserProfile>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getCart(): Promise<Array<CartItem>>;
    getOrder(orderId: OrderId): Promise<OrderDetail>;
    getProduct(id: ProductId): Promise<Detail>;
    getProfile(user: Principal): Promise<UserProfile>;
    getSellerOrders(): Promise<Array<OrderDetail>>;
    getSellerProducts(): Promise<Array<Detail>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    publishProduct(id: ProductId): Promise<void>;
    removeFromCart(productId: ProductId): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    searchProducts(keyword: string, category: ProductCategory | null): Promise<Array<Detail>>;
    setCartItemQuantity(productId: ProductId, quantity: bigint): Promise<void>;
    unpublishProduct(id: ProductId): Promise<void>;
    updateOrderStatus(orderId: OrderId, status: OrderStatus): Promise<void>;
    updateProduct(id: ProductId, name: string, description: string, price: number, stock: bigint, category: ProductCategory, images: Array<ProductImage>, mrp: number | null): Promise<void>;
    updateProfile(name: string, activeRole: Variant_Buyer_Seller, storeProfile: {
        storeName: string;
        storeDescription: string;
    } | null): Promise<void>;
}
