import { api } from "encore.dev/api";
import { Query } from "encore.dev/api";
import { productDB } from "./db";

export interface GetWishlistParams {
  customerEmail: Query<string>;
}

export interface WishlistProduct {
  id: number;
  name: string;
  shortDescription: string;
  categoryName: string;
  brandName: string;
  price: number;
  originalPrice?: number;
  images: string[];
  rating: number;
  reviewCount: number;
  stockQuantity: number;
  addedAt: string;
}

export interface WishlistResponse {
  products: WishlistProduct[];
  totalItems: number;
}

// Retrieves the customer's wishlist.
export const getWishlist = api<GetWishlistParams, WishlistResponse>(
  { expose: true, method: "GET", path: "/product/wishlist" },
  async ({ customerEmail }) => {
    const wishlistProducts = await productDB.queryAll<any>`
      SELECT 
        p.id,
        p.name,
        p.short_description,
        pc.name as category_name,
        b.name as brand_name,
        p.price,
        p.original_price,
        p.images,
        p.rating,
        p.review_count,
        p.stock_quantity,
        w.created_at as added_at
      FROM wishlists w
      JOIN products p ON w.product_id = p.id
      LEFT JOIN product_categories pc ON p.category_id = pc.id
      LEFT JOIN brands b ON p.brand_id = b.id
      WHERE w.customer_email = ${customerEmail} AND p.is_active = true
      ORDER BY w.created_at DESC
    `;

    const mappedProducts: WishlistProduct[] = wishlistProducts.map(p => ({
      id: p.id,
      name: p.name,
      shortDescription: p.short_description,
      categoryName: p.category_name || '',
      brandName: p.brand_name || '',
      price: p.price,
      originalPrice: p.original_price,
      images: p.images || [],
      rating: p.rating,
      reviewCount: p.review_count,
      stockQuantity: p.stock_quantity,
      addedAt: p.added_at,
    }));

    return {
      products: mappedProducts,
      totalItems: mappedProducts.length,
    };
  }
);
