import { api } from "encore.dev/api";
import { productDB } from "./db";

export interface ProductCategory {
  id: number;
  name: string;
  description: string;
  parentId?: number;
  imageUrl?: string;
  productCount?: number;
  subcategories?: ProductCategory[];
}

export interface ListCategoriesResponse {
  categories: ProductCategory[];
}

// Retrieves all product categories with hierarchical structure.
export const listCategories = api<void, ListCategoriesResponse>(
  { expose: true, method: "GET", path: "/product/categories" },
  async () => {
    // Get all categories with product counts
    const allCategories = await productDB.queryAll<any>`
      SELECT 
        pc.id,
        pc.name,
        pc.description,
        pc.parent_id,
        pc.image_url,
        pc.sort_order,
        COUNT(p.id) as product_count
      FROM product_categories pc
      LEFT JOIN products p ON pc.id = p.category_id AND p.is_active = true
      WHERE pc.is_active = true
      GROUP BY pc.id, pc.name, pc.description, pc.parent_id, pc.image_url, pc.sort_order
      ORDER BY pc.sort_order, pc.name
    `;

    // Build hierarchical structure
    const categoryMap = new Map<number, ProductCategory>();
    const rootCategories: ProductCategory[] = [];

    // First pass: create all category objects
    allCategories.forEach(cat => {
      const category: ProductCategory = {
        id: cat.id,
        name: cat.name,
        description: cat.description,
        parentId: cat.parent_id,
        imageUrl: cat.image_url,
        productCount: cat.product_count,
        subcategories: [],
      };
      categoryMap.set(cat.id, category);
    });

    // Second pass: build hierarchy
    allCategories.forEach(cat => {
      const category = categoryMap.get(cat.id)!;
      if (cat.parent_id) {
        const parent = categoryMap.get(cat.parent_id);
        if (parent) {
          parent.subcategories!.push(category);
        }
      } else {
        rootCategories.push(category);
      }
    });

    return { categories: rootCategories };
  }
);
