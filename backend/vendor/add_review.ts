import { api, APIError } from "encore.dev/api";
import { vendorDB } from "./db";

export interface AddVendorReviewRequest {
  vendorId: number;
  customerName: string;
  customerEmail?: string;
  rating: number;
  reviewText: string;
  weddingDate?: string;
  photos?: string[];
  isVerified?: boolean;
}

export interface AddVendorReviewResponse {
  success: boolean;
  message: string;
  reviewId: number;
}

// Adds a new vendor review.
export const addVendorReview = api<AddVendorReviewRequest, AddVendorReviewResponse>(
  { expose: true, method: "POST", path: "/vendor/:vendorId/review" },
  async (req) => {
    // Validate rating
    if (req.rating < 1 || req.rating > 5) {
      throw APIError.invalidArgument("Rating must be between 1 and 5");
    }

    // Check if vendor exists
    const vendor = await vendorDB.queryRow<any>`
      SELECT id FROM vendors WHERE id = ${req.vendorId} AND is_active = true
    `;

    if (!vendor) {
      throw APIError.notFound("Vendor not found");
    }

    // Insert review
    const review = await vendorDB.queryRow<any>`
      INSERT INTO vendor_reviews (
        vendor_id, customer_name, customer_email, rating, 
        review_text, wedding_date, photos, is_verified
      )
      VALUES (
        ${req.vendorId}, ${req.customerName}, ${req.customerEmail || null}, 
        ${req.rating}, ${req.reviewText}, ${req.weddingDate || null}, 
        ${req.photos || []}, ${req.isVerified || false}
      )
      RETURNING id
    `;

    // Update vendor rating and review count
    await vendorDB.exec`
      UPDATE vendors 
      SET 
        rating = (
          SELECT AVG(rating)::DOUBLE PRECISION 
          FROM vendor_reviews 
          WHERE vendor_id = ${req.vendorId}
        ),
        review_count = (
          SELECT COUNT(*) 
          FROM vendor_reviews 
          WHERE vendor_id = ${req.vendorId}
        ),
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ${req.vendorId}
    `;

    return {
      success: true,
      message: "Review submitted successfully",
      reviewId: review.id,
    };
  }
);
