import { api, APIError } from "encore.dev/api";
import { productDB } from "./db";

export interface GetProductParams {
  id: number;
}

export interface ProductVariant {
  id: number;
  name: string;
  sku: string;
  price?: number;
  attributes: Record<string, string>;
  stockQuantity: number;
  images: string[];
}

export interface ProductReview {
  id: number;
  customerName: string;
  rating: number;
  reviewTitle: string;
  reviewText: string;
  photos: string[];
  isVerifiedPurchase: boolean;
  createdAt: string;
}

export interface ProductDetails {
  id: number;
  name: string;
  description: string;
  shortDescription: string;
  categoryName: string;
  brandName: string;
  sku: string;
  price: number;
  originalPrice?: number;
  isCustomizable: boolean;
  customizationNote?: string;
  material: string;
  color: string;
  sizeGuide?: string;
  careInstructions?: string;
  images: string[];
  tags: string[];
  isFeatured: boolean;
  stockQuantity: number;
  minOrderQuantity: number;
  weightGrams?: number;
  dimensionsCm?: string;
  rating: number;
  reviewCount: number;
  variants: ProductVariant[];
  reviews: ProductReview[];
  relatedProducts: Array<{
    id: number;
    name: string;
    price: number;
    images: string[];
    rating: number;
  }>;
}

// Retrieves detailed information about a specific product.
export const getProduct = api<GetProductParams, ProductDetails>(
  { expose: true, method: "GET", path: "/product/:id" },
  async ({ id }) => {
    // Get product details
    const product = await productDB.queryRow<any>`
      SELECT 
        p.*,
        pc.name as category_name,
        b.name as brand_name
      FROM products p
      LEFT JOIN product_categories pc ON p.category_id = pc.id
      LEFT JOIN brands b ON p.brand_id = b.id
      WHERE p.id = ${id} AND p.is_active = true
    `;

    if (!product) {
      throw APIError.notFound("Product not found");
    }

    // Get product variants
    const variants = await productDB.queryAll<any>`
      SELECT *
      FROM product_variants
      WHERE product_id = ${id} AND is_active = true
      ORDER BY name
    `;

    // Get product reviews (latest 10)
    const reviews = await productDB.queryAll<any>`
      SELECT *
      FROM product_reviews
      WHERE product_id = ${id} AND is_approved = true
      ORDER BY created_at DESC
      LIMIT 10
    `;

    // Get related products (same category, different product)
    const relatedProducts = await productDB.queryAll<any>`
      SELECT id, name, price, images, rating
      FROM products
      WHERE category_id = ${product.category_id} 
        AND id != ${id} 
        AND is_active = true
      ORDER BY rating DESC, review_count DESC
      LIMIT 8
    `;

    const productDetails: ProductDetails = {
      id: product.id,
      name: product.name,
      description: product.description,
      shortDescription: product.short_description,
      categoryName: product.category_name || '',
      brandName: product.brand_name || '',
      sku: product.sku,
      price: product.price,
      originalPrice: product.original_price,
      isCustomizable: product.is_customizable,
      customizationNote: product.customization_note,
      material: product.material || '',
      color: product.color || '',
      sizeGuide: product.size_guide,
      careInstructions: product.care_instructions,
      images: product.images || [],
      tags: product.tags || [],
      isFeatured: product.is_featured,
      stockQuantity: product.stock_quantity,
      minOrderQuantity: product.min_order_quantity,
      weightGrams: product.weight_grams,
      dimensionsCm: product.dimensions_cm,
      rating: product.rating,
      reviewCount: product.review_count,
      variants: variants.map(v => ({
        id: v.id,
        name: v.name,
        sku: v.sku,
        price: v.price,
        attributes: v.attributes || {},
        stockQuantity: v.stock_quantity,
        images: v.images || [],
      })),
      reviews: reviews.map(r => ({
        id: r.id,
        customerName: r.customer_name,
        rating: r.rating,
        reviewTitle: r.review_title,
        reviewText: r.review_text,
        photos: r.photos || [],
        isVerifiedPurchase: r.is_verified_purchase,
        createdAt: r.created_at,
      })),
      relatedProducts: relatedProducts.map(rp => ({
        id: rp.id,
        name: rp.name,
        price: rp.price,
        images: rp.images || [],
        rating: rp.rating,
      })),
    };

    return productDetails;
  }
);
