import { api, APIError } from "encore.dev/api";
import { productDB } from "./db";

export interface AddToWishlistRequest {
  productId: number;
  customerEmail: string;
}

export interface WishlistResponse {
  success: boolean;
  message: string;
  isInWishlist: boolean;
}

// Adds or removes a product from the customer's wishlist.
export const toggleWishlist = api<AddToWishlistRequest, WishlistResponse>(
  { expose: true, method: "POST", path: "/product/:productId/wishlist" },
  async (req) => {
    // Check if product exists
    const product = await productDB.queryRow<any>`
      SELECT id FROM products WHERE id = ${req.productId} AND is_active = true
    `;

    if (!product) {
      throw APIError.notFound("Product not found");
    }

    // Check if already in wishlist
    const existingWishlist = await productDB.queryRow<any>`
      SELECT id FROM wishlists 
      WHERE customer_email = ${req.customerEmail} AND product_id = ${req.productId}
    `;

    if (existingWishlist) {
      // Remove from wishlist
      await productDB.exec`
        DELETE FROM wishlists 
        WHERE customer_email = ${req.customerEmail} AND product_id = ${req.productId}
      `;

      return {
        success: true,
        message: "Product removed from wishlist",
        isInWishlist: false,
      };
    } else {
      // Add to wishlist
      await productDB.exec`
        INSERT INTO wishlists (customer_email, product_id)
        VALUES (${req.customerEmail}, ${req.productId})
      `;

      return {
        success: true,
        message: "Product added to wishlist",
        isInWishlist: true,
      };
    }
  }
);
