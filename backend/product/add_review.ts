import { api, APIError } from "encore.dev/api";
import { productDB } from "./db";

export interface AddReviewRequest {
  productId: number;
  customerName: string;
  customerEmail?: string;
  rating: number;
  reviewTitle?: string;
  reviewText: string;
  photos?: string[];
  isVerifiedPurchase?: boolean;
}

export interface AddReviewResponse {
  success: boolean;
  message: string;
  reviewId: number;
}

// Adds a new product review.
export const addReview = api<AddReviewRequest, AddReviewResponse>(
  { expose: true, method: "POST", path: "/product/:productId/review" },
  async (req) => {
    // Validate rating
    if (req.rating < 1 || req.rating > 5) {
      throw APIError.invalidArgument("Rating must be between 1 and 5");
    }

    // Check if product exists
    const product = await productDB.queryRow<any>`
      SELECT id FROM products WHERE id = ${req.productId} AND is_active = true
    `;

    if (!product) {
      throw APIError.notFound("Product not found");
    }

    // Insert review
    const review = await productDB.queryRow<any>`
      INSERT INTO product_reviews (
        product_id, customer_name, customer_email, rating, 
        review_title, review_text, photos, is_verified_purchase
      )
      VALUES (
        ${req.productId}, ${req.customerName}, ${req.customerEmail || null}, 
        ${req.rating}, ${req.reviewTitle || null}, ${req.reviewText}, 
        ${req.photos || []}, ${req.isVerifiedPurchase || false}
      )
      RETURNING id
    `;

    // Update product rating and review count
    await productDB.exec`
      UPDATE products 
      SET 
        rating = (
          SELECT AVG(rating)::DOUBLE PRECISION 
          FROM product_reviews 
          WHERE product_id = ${req.productId} AND is_approved = true
        ),
        review_count = (
          SELECT COUNT(*) 
          FROM product_reviews 
          WHERE product_id = ${req.productId} AND is_approved = true
        ),
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ${req.productId}
    `;

    return {
      success: true,
      message: "Review submitted successfully. It will be published after approval.",
      reviewId: review.id,
    };
  }
);
