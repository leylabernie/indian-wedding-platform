import { api } from "encore.dev/api";
import { Query } from "encore.dev/api";
import { productDB } from "./db";

export interface SearchProductsParams {
  category?: Query<string>;
  brand?: Query<string>;
  minPrice?: Query<number>;
  maxPrice?: Query<number>;
  color?: Query<string>;
  material?: Query<string>;
  search?: Query<string>;
  tags?: Query<string>;
  featured?: Query<boolean>;
  page?: Query<number>;
  limit?: Query<number>;
  sortBy?: Query<string>; // price, rating, name, newest
  sortOrder?: Query<string>; // asc, desc
}

export interface Product {
  id: number;
  name: string;
  shortDescription: string;
  categoryName: string;
  brandName: string;
  price: number;
  originalPrice?: number;
  isCustomizable: boolean;
  material: string;
  color: string;
  images: string[];
  tags: string[];
  isFeatured: boolean;
  rating: number;
  reviewCount: number;
  stockQuantity: number;
}

export interface SearchProductsResponse {
  products: Product[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  filters: {
    categories: Array<{ name: string; count: number }>;
    brands: Array<{ name: string; count: number }>;
    colors: Array<{ name: string; count: number }>;
    materials: Array<{ name: string; count: number }>;
    priceRange: { min: number; max: number };
  };
}

// Searches products with advanced filtering and sorting options.
export const searchProducts = api<SearchProductsParams, SearchProductsResponse>(
  { expose: true, method: "GET", path: "/product/search" },
  async (params) => {
    const page = params.page || 1;
    const limit = Math.min(params.limit || 20, 100);
    const offset = (page - 1) * limit;
    
    let whereConditions = ["p.is_active = true"];
    let queryParams: any[] = [];
    let paramIndex = 1;

    if (params.category) {
      whereConditions.push(`pc.name ILIKE $${paramIndex}`);
      queryParams.push(`%${params.category}%`);
      paramIndex++;
    }

    if (params.brand) {
      whereConditions.push(`b.name ILIKE $${paramIndex}`);
      queryParams.push(`%${params.brand}%`);
      paramIndex++;
    }

    if (params.minPrice) {
      whereConditions.push(`p.price >= $${paramIndex}`);
      queryParams.push(params.minPrice);
      paramIndex++;
    }

    if (params.maxPrice) {
      whereConditions.push(`p.price <= $${paramIndex}`);
      queryParams.push(params.maxPrice);
      paramIndex++;
    }

    if (params.color) {
      whereConditions.push(`p.color ILIKE $${paramIndex}`);
      queryParams.push(`%${params.color}%`);
      paramIndex++;
    }

    if (params.material) {
      whereConditions.push(`p.material ILIKE $${paramIndex}`);
      queryParams.push(`%${params.material}%`);
      paramIndex++;
    }

    if (params.search) {
      whereConditions.push(`(p.name ILIKE $${paramIndex} OR p.description ILIKE $${paramIndex} OR p.short_description ILIKE $${paramIndex})`);
      queryParams.push(`%${params.search}%`);
      paramIndex++;
    }

    if (params.tags) {
      whereConditions.push(`$${paramIndex} = ANY(p.tags)`);
      queryParams.push(params.tags);
      paramIndex++;
    }

    if (params.featured) {
      whereConditions.push(`p.is_featured = $${paramIndex}`);
      queryParams.push(params.featured);
      paramIndex++;
    }

    const whereClause = whereConditions.join(" AND ");

    // Determine sort order
    let orderBy = "p.is_featured DESC, p.rating DESC, p.review_count DESC";
    if (params.sortBy) {
      const sortOrder = params.sortOrder === "asc" ? "ASC" : "DESC";
      switch (params.sortBy) {
        case "price":
          orderBy = `p.price ${sortOrder}`;
          break;
        case "rating":
          orderBy = `p.rating ${sortOrder}`;
          break;
        case "name":
          orderBy = `p.name ${sortOrder}`;
          break;
        case "newest":
          orderBy = `p.created_at ${sortOrder}`;
          break;
      }
    }

    // Get total count
    const countQuery = `
      SELECT COUNT(*) as total
      FROM products p
      LEFT JOIN product_categories pc ON p.category_id = pc.id
      LEFT JOIN brands b ON p.brand_id = b.id
      WHERE ${whereClause}
    `;
    
    const countResult = await productDB.rawQueryRow<{ total: number }>(countQuery, ...queryParams);
    const total = countResult?.total || 0;

    // Get products
    const productsQuery = `
      SELECT 
        p.id,
        p.name,
        p.short_description,
        pc.name as category_name,
        b.name as brand_name,
        p.price,
        p.original_price,
        p.is_customizable,
        p.material,
        p.color,
        p.images,
        p.tags,
        p.is_featured,
        p.rating,
        p.review_count,
        p.stock_quantity
      FROM products p
      LEFT JOIN product_categories pc ON p.category_id = pc.id
      LEFT JOIN brands b ON p.brand_id = b.id
      WHERE ${whereClause}
      ORDER BY ${orderBy}
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `;

    queryParams.push(limit, offset);
    const products = await productDB.rawQueryAll<any>(productsQuery, ...queryParams);

    // Get filter data
    const filtersQuery = `
      SELECT 
        pc.name as category_name,
        b.name as brand_name,
        p.color,
        p.material,
        p.price
      FROM products p
      LEFT JOIN product_categories pc ON p.category_id = pc.id
      LEFT JOIN brands b ON p.brand_id = b.id
      WHERE p.is_active = true
    `;
    
    const filterData = await productDB.rawQueryAll<any>(filtersQuery);
    
    // Process filter data
    const categoryCount = new Map<string, number>();
    const brandCount = new Map<string, number>();
    const colorCount = new Map<string, number>();
    const materialCount = new Map<string, number>();
    let minPrice = Infinity;
    let maxPrice = 0;

    filterData.forEach(item => {
      if (item.category_name) {
        categoryCount.set(item.category_name, (categoryCount.get(item.category_name) || 0) + 1);
      }
      if (item.brand_name) {
        brandCount.set(item.brand_name, (brandCount.get(item.brand_name) || 0) + 1);
      }
      if (item.color) {
        colorCount.set(item.color, (colorCount.get(item.color) || 0) + 1);
      }
      if (item.material) {
        materialCount.set(item.material, (materialCount.get(item.material) || 0) + 1);
      }
      if (item.price) {
        minPrice = Math.min(minPrice, item.price);
        maxPrice = Math.max(maxPrice, item.price);
      }
    });

    const mappedProducts: Product[] = products.map(p => ({
      id: p.id,
      name: p.name,
      shortDescription: p.short_description,
      categoryName: p.category_name || '',
      brandName: p.brand_name || '',
      price: p.price,
      originalPrice: p.original_price,
      isCustomizable: p.is_customizable,
      material: p.material || '',
      color: p.color || '',
      images: p.images || [],
      tags: p.tags || [],
      isFeatured: p.is_featured,
      rating: p.rating,
      reviewCount: p.review_count,
      stockQuantity: p.stock_quantity,
    }));

    return {
      products: mappedProducts,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      filters: {
        categories: Array.from(categoryCount.entries()).map(([name, count]) => ({ name, count })),
        brands: Array.from(brandCount.entries()).map(([name, count]) => ({ name, count })),
        colors: Array.from(colorCount.entries()).map(([name, count]) => ({ name, count })),
        materials: Array.from(materialCount.entries()).map(([name, count]) => ({ name, count })),
        priceRange: { min: minPrice === Infinity ? 0 : minPrice, max: maxPrice },
      },
    };
  }
);
