import { api } from "encore.dev/api";
import { Query } from "encore.dev/api";
import { vendorDB } from "./db";

export interface SearchVendorsParams {
  category?: Query<string>;
  city?: Query<string>;
  state?: Query<string>;
  minBudget?: Query<number>;
  maxBudget?: Query<number>;
  rating?: Query<number>;
  search?: Query<string>;
  page?: Query<number>;
  limit?: Query<number>;
  sortBy?: Query<string>; // rating, price, name, experience
  sortOrder?: Query<string>; // asc, desc
}

export interface Vendor {
  id: number;
  name: string;
  description: string;
  categoryName: string;
  locationCity: string;
  locationState: string;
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
}

export interface SearchVendorsResponse {
  vendors: Vendor[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Searches vendors with advanced filtering and sorting options.
export const searchVendors = api<SearchVendorsParams, SearchVendorsResponse>(
  { expose: true, method: "GET", path: "/vendor/search" },
  async (params) => {
    const page = params.page || 1;
    const limit = Math.min(params.limit || 20, 100);
    const offset = (page - 1) * limit;
    
    let whereConditions = ["v.is_active = true"];
    let queryParams: any[] = [];
    let paramIndex = 1;

    if (params.category) {
      whereConditions.push(`vc.name ILIKE $${paramIndex}`);
      queryParams.push(`%${params.category}%`);
      paramIndex++;
    }

    if (params.city) {
      whereConditions.push(`v.location_city ILIKE $${paramIndex}`);
      queryParams.push(`%${params.city}%`);
      paramIndex++;
    }

    if (params.state) {
      whereConditions.push(`v.location_state ILIKE $${paramIndex}`);
      queryParams.push(`%${params.state}%`);
      paramIndex++;
    }

    if (params.minBudget) {
      whereConditions.push(`v.max_budget >= $${paramIndex}`);
      queryParams.push(params.minBudget);
      paramIndex++;
    }

    if (params.maxBudget) {
      whereConditions.push(`v.min_budget <= $${paramIndex}`);
      queryParams.push(params.maxBudget);
      paramIndex++;
    }

    if (params.rating) {
      whereConditions.push(`v.rating >= $${paramIndex}`);
      queryParams.push(params.rating);
      paramIndex++;
    }

    if (params.search) {
      whereConditions.push(`(v.name ILIKE $${paramIndex} OR v.description ILIKE $${paramIndex} OR vc.name ILIKE $${paramIndex})`);
      queryParams.push(`%${params.search}%`);
      paramIndex++;
    }

    const whereClause = whereConditions.join(" AND ");

    // Determine sort order
    let orderBy = "v.rating DESC, v.review_count DESC";
    if (params.sortBy) {
      const sortOrder = params.sortOrder === "asc" ? "ASC" : "DESC";
      switch (params.sortBy) {
        case "rating":
          orderBy = `v.rating ${sortOrder}`;
          break;
        case "price":
          orderBy = `v.min_budget ${sortOrder}`;
          break;
        case "name":
          orderBy = `v.name ${sortOrder}`;
          break;
        case "experience":
          orderBy = `v.years_experience ${sortOrder}`;
          break;
      }
    }

    // Get total count
    const countQuery = `
      SELECT COUNT(*) as total
      FROM vendors v
      JOIN vendor_categories vc ON v.category_id = vc.id
      WHERE ${whereClause}
    `;
    
    const countResult = await vendorDB.rawQueryRow<{ total: number }>(countQuery, ...queryParams);
    const total = countResult?.total || 0;

    // Get vendors
    const vendorsQuery = `
      SELECT 
        v.id,
        v.name,
        v.description,
        vc.name as category_name,
        v.location_city,
        v.location_state,
        v.min_budget,
        v.max_budget,
        v.rating,
        v.review_count,
        v.is_verified,
        v.portfolio_images,
        v.services_offered,
        v.years_experience,
        v.website_url,
        v.instagram_handle
      FROM vendors v
      JOIN vendor_categories vc ON v.category_id = vc.id
      WHERE ${whereClause}
      ORDER BY ${orderBy}
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `;

    queryParams.push(limit, offset);
    const vendors = await vendorDB.rawQueryAll<any>(vendorsQuery, ...queryParams);

    const mappedVendors: Vendor[] = vendors.map(v => ({
      id: v.id,
      name: v.name,
      description: v.description,
      categoryName: v.category_name,
      locationCity: v.location_city,
      locationState: v.location_state,
      minBudget: v.min_budget,
      maxBudget: v.max_budget,
      rating: v.rating,
      reviewCount: v.review_count,
      isVerified: v.is_verified,
      portfolioImages: v.portfolio_images || [],
      servicesOffered: v.services_offered || [],
      yearsExperience: v.years_experience,
      websiteUrl: v.website_url,
      instagramHandle: v.instagram_handle,
    }));

    return {
      vendors: mappedVendors,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }
);
