import { api } from "encore.dev/api";
import { Query } from "encore.dev/api";
import { inspirationDB } from "./db";

export interface SearchInspirationParams {
  category?: Query<string>;
  style?: Query<string>;
  color?: Query<string>;
  budgetRange?: Query<string>;
  season?: Query<string>;
  venueType?: Query<string>;
  guestCount?: Query<string>;
  search?: Query<string>;
  tags?: Query<string>;
  featured?: Query<boolean>;
  trending?: Query<boolean>;
  page?: Query<number>;
  limit?: Query<number>;
  sortBy?: Query<string>; // likes, views, newest, trending
}

export interface InspirationPost {
  id: number;
  title: string;
  description: string;
  categoryName: string;
  imageUrl: string;
  additionalImages: string[];
  tags: string[];
  styleTags: string[];
  colorPalette: string[];
  budgetRange?: string;
  season?: string;
  venueType?: string;
  guestCountRange?: string;
  likesCount: number;
  viewsCount: number;
  savesCount: number;
  sharesCount: number;
  isFeatured: boolean;
  isTrending: boolean;
  createdBy?: string;
  sourceUrl?: string;
  createdAt: string;
}

export interface SearchInspirationResponse {
  posts: InspirationPost[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  filters: {
    categories: Array<{ name: string; count: number }>;
    styles: Array<{ name: string; count: number }>;
    colors: Array<{ name: string; count: number }>;
    budgetRanges: Array<{ name: string; count: number }>;
    seasons: Array<{ name: string; count: number }>;
    venueTypes: Array<{ name: string; count: number }>;
  };
}

// Searches inspiration posts with advanced filtering and sorting options.
export const searchInspiration = api<SearchInspirationParams, SearchInspirationResponse>(
  { expose: true, method: "GET", path: "/inspiration/search" },
  async (params) => {
    const page = params.page || 1;
    const limit = Math.min(params.limit || 20, 100);
    const offset = (page - 1) * limit;
    
    let whereConditions = ["ip.is_active = true"];
    let queryParams: any[] = [];
    let paramIndex = 1;

    if (params.category) {
      whereConditions.push(`ic.name ILIKE $${paramIndex}`);
      queryParams.push(`%${params.category}%`);
      paramIndex++;
    }

    if (params.style) {
      whereConditions.push(`$${paramIndex} = ANY(ip.style_tags)`);
      queryParams.push(params.style);
      paramIndex++;
    }

    if (params.color) {
      whereConditions.push(`$${paramIndex} = ANY(ip.color_palette)`);
      queryParams.push(params.color);
      paramIndex++;
    }

    if (params.budgetRange) {
      whereConditions.push(`ip.budget_range = $${paramIndex}`);
      queryParams.push(params.budgetRange);
      paramIndex++;
    }

    if (params.season) {
      whereConditions.push(`ip.season = $${paramIndex}`);
      queryParams.push(params.season);
      paramIndex++;
    }

    if (params.venueType) {
      whereConditions.push(`ip.venue_type ILIKE $${paramIndex}`);
      queryParams.push(`%${params.venueType}%`);
      paramIndex++;
    }

    if (params.guestCount) {
      whereConditions.push(`ip.guest_count_range = $${paramIndex}`);
      queryParams.push(params.guestCount);
      paramIndex++;
    }

    if (params.search) {
      whereConditions.push(`(ip.title ILIKE $${paramIndex} OR ip.description ILIKE $${paramIndex})`);
      queryParams.push(`%${params.search}%`);
      paramIndex++;
    }

    if (params.tags) {
      whereConditions.push(`$${paramIndex} = ANY(ip.tags)`);
      queryParams.push(params.tags);
      paramIndex++;
    }

    if (params.featured) {
      whereConditions.push(`ip.is_featured = $${paramIndex}`);
      queryParams.push(params.featured);
      paramIndex++;
    }

    if (params.trending) {
      whereConditions.push(`ip.is_trending = $${paramIndex}`);
      queryParams.push(params.trending);
      paramIndex++;
    }

    const whereClause = whereConditions.join(" AND ");

    // Determine sort order
    let orderBy = "ip.is_featured DESC, ip.likes_count DESC, ip.created_at DESC";
    if (params.sortBy) {
      switch (params.sortBy) {
        case "likes":
          orderBy = "ip.likes_count DESC";
          break;
        case "views":
          orderBy = "ip.views_count DESC";
          break;
        case "newest":
          orderBy = "ip.created_at DESC";
          break;
        case "trending":
          orderBy = "ip.is_trending DESC, ip.likes_count DESC";
          break;
      }
    }

    // Get total count
    const countQuery = `
      SELECT COUNT(*) as total
      FROM inspiration_posts ip
      LEFT JOIN inspiration_categories ic ON ip.category_id = ic.id
      WHERE ${whereClause}
    `;
    
    const countResult = await inspirationDB.rawQueryRow<{ total: number }>(countQuery, ...queryParams);
    const total = countResult?.total || 0;

    // Get posts
    const postsQuery = `
      SELECT 
        ip.id,
        ip.title,
        ip.description,
        ic.name as category_name,
        ip.image_url,
        ip.additional_images,
        ip.tags,
        ip.style_tags,
        ip.color_palette,
        ip.budget_range,
        ip.season,
        ip.venue_type,
        ip.guest_count_range,
        ip.likes_count,
        ip.views_count,
        ip.saves_count,
        ip.shares_count,
        ip.is_featured,
        ip.is_trending,
        ip.created_by,
        ip.source_url,
        ip.created_at
      FROM inspiration_posts ip
      LEFT JOIN inspiration_categories ic ON ip.category_id = ic.id
      WHERE ${whereClause}
      ORDER BY ${orderBy}
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `;

    queryParams.push(limit, offset);
    const posts = await inspirationDB.rawQueryAll<any>(postsQuery, ...queryParams);

    // Get filter data
    const filtersQuery = `
      SELECT 
        ic.name as category_name,
        ip.style_tags,
        ip.color_palette,
        ip.budget_range,
        ip.season,
        ip.venue_type
      FROM inspiration_posts ip
      LEFT JOIN inspiration_categories ic ON ip.category_id = ic.id
      WHERE ip.is_active = true
    `;
    
    const filterData = await inspirationDB.rawQueryAll<any>(filtersQuery);
    
    // Process filter data
    const categoryCount = new Map<string, number>();
    const styleCount = new Map<string, number>();
    const colorCount = new Map<string, number>();
    const budgetCount = new Map<string, number>();
    const seasonCount = new Map<string, number>();
    const venueCount = new Map<string, number>();

    filterData.forEach(item => {
      if (item.category_name) {
        categoryCount.set(item.category_name, (categoryCount.get(item.category_name) || 0) + 1);
      }
      if (item.style_tags) {
        item.style_tags.forEach((style: string) => {
          styleCount.set(style, (styleCount.get(style) || 0) + 1);
        });
      }
      if (item.color_palette) {
        item.color_palette.forEach((color: string) => {
          colorCount.set(color, (colorCount.get(color) || 0) + 1);
        });
      }
      if (item.budget_range) {
        budgetCount.set(item.budget_range, (budgetCount.get(item.budget_range) || 0) + 1);
      }
      if (item.season) {
        seasonCount.set(item.season, (seasonCount.get(item.season) || 0) + 1);
      }
      if (item.venue_type) {
        venueCount.set(item.venue_type, (venueCount.get(item.venue_type) || 0) + 1);
      }
    });

    const mappedPosts: InspirationPost[] = posts.map(p => ({
      id: p.id,
      title: p.title,
      description: p.description,
      categoryName: p.category_name || '',
      imageUrl: p.image_url,
      additionalImages: p.additional_images || [],
      tags: p.tags || [],
      styleTags: p.style_tags || [],
      colorPalette: p.color_palette || [],
      budgetRange: p.budget_range,
      season: p.season,
      venueType: p.venue_type,
      guestCountRange: p.guest_count_range,
      likesCount: p.likes_count,
      viewsCount: p.views_count,
      savesCount: p.saves_count,
      sharesCount: p.shares_count,
      isFeatured: p.is_featured,
      isTrending: p.is_trending,
      createdBy: p.created_by,
      sourceUrl: p.source_url,
      createdAt: p.created_at,
    }));

    return {
      posts: mappedPosts,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      filters: {
        categories: Array.from(categoryCount.entries()).map(([name, count]) => ({ name, count })),
        styles: Array.from(styleCount.entries()).map(([name, count]) => ({ name, count })),
        colors: Array.from(colorCount.entries()).map(([name, count]) => ({ name, count })),
        budgetRanges: Array.from(budgetCount.entries()).map(([name, count]) => ({ name, count })),
        seasons: Array.from(seasonCount.entries()).map(([name, count]) => ({ name, count })),
        venueTypes: Array.from(venueCount.entries()).map(([name, count]) => ({ name, count })),
      },
    };
  }
);
