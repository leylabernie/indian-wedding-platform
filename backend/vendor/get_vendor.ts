import { api, APIError } from "encore.dev/api";
import { vendorDB } from "./db";

export interface GetVendorParams {
  id: number;
}

export interface VendorPackage {
  id: number;
  name: string;
  description: string;
  price: number;
  durationHours?: number;
  includes: string[];
  excludes: string[];
  isCustomizable: boolean;
}

export interface VendorReview {
  id: number;
  customerName: string;
  rating: number;
  reviewText: string;
  weddingDate?: string;
  photos: string[];
  isVerified: boolean;
  createdAt: string;
}

export interface VendorDetails {
  id: number;
  name: string;
  email: string;
  phone: string;
  description: string;
  categoryName: string;
  locationCity: string;
  locationState: string;
  locationAddress: string;
  latitude?: number;
  longitude?: number;
  minBudget: number;
  maxBudget: number;
  rating: number;
  reviewCount: number;
  isVerified: boolean;
  portfolioImages: string[];
  servicesOffered: string[];
  yearsExperience: number;
  websiteUrl?: string;
  instagramHandle?: string;
  packages: VendorPackage[];
  reviews: VendorReview[];
}

// Retrieves detailed information about a specific vendor.
export const getVendor = api<GetVendorParams, VendorDetails>(
  { expose: true, method: "GET", path: "/vendor/:id" },
  async ({ id }) => {
    // Get vendor details
    const vendor = await vendorDB.queryRow<any>`
      SELECT 
        v.*,
        vc.name as category_name
      FROM vendors v
      JOIN vendor_categories vc ON v.category_id = vc.id
      WHERE v.id = ${id} AND v.is_active = true
    `;

    if (!vendor) {
      throw APIError.notFound("Vendor not found");
    }

    // Get vendor packages
    const packages = await vendorDB.queryAll<any>`
      SELECT *
      FROM vendor_packages
      WHERE vendor_id = ${id} AND is_active = true
      ORDER BY price ASC
    `;

    // Get vendor reviews (latest 10)
    const reviews = await vendorDB.queryAll<any>`
      SELECT *
      FROM vendor_reviews
      WHERE vendor_id = ${id}
      ORDER BY created_at DESC
      LIMIT 10
    `;

    const vendorDetails: VendorDetails = {
      id: vendor.id,
      name: vendor.name,
      email: vendor.email,
      phone: vendor.phone,
      description: vendor.description,
      categoryName: vendor.category_name,
      locationCity: vendor.location_city,
      locationState: vendor.location_state,
      locationAddress: vendor.location_address,
      latitude: vendor.latitude,
      longitude: vendor.longitude,
      minBudget: vendor.min_budget,
      maxBudget: vendor.max_budget,
      rating: vendor.rating,
      reviewCount: vendor.review_count,
      isVerified: vendor.is_verified,
      portfolioImages: vendor.portfolio_images || [],
      servicesOffered: vendor.services_offered || [],
      yearsExperience: vendor.years_experience,
      websiteUrl: vendor.website_url,
      instagramHandle: vendor.instagram_handle,
      packages: packages.map(p => ({
        id: p.id,
        name: p.name,
        description: p.description,
        price: p.price,
        durationHours: p.duration_hours,
        includes: p.includes || [],
        excludes: p.excludes || [],
        isCustomizable: p.is_customizable,
      })),
      reviews: reviews.map(r => ({
        id: r.id,
        customerName: r.customer_name,
        rating: r.rating,
        reviewText: r.review_text,
        weddingDate: r.wedding_date,
        photos: r.photos || [],
        isVerified: r.is_verified,
        createdAt: r.created_at,
      })),
    };

    return vendorDetails;
  }
);
