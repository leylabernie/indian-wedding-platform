import { api } from "encore.dev/api";
import { vendorDB } from "./db";

export interface VendorCategory {
  id: number;
  name: string;
  description: string;
  icon: string;
  vendorCount?: number;
}

export interface ListCategoriesResponse {
  categories: VendorCategory[];
}

// Retrieves all vendor categories with optional vendor counts.
export const listCategories = api<void, ListCategoriesResponse>(
  { expose: true, method: "GET", path: "/vendor/categories" },
  async () => {
    const categories = await vendorDB.queryAll<VendorCategory>`
      SELECT 
        vc.id,
        vc.name,
        vc.description,
        vc.icon,
        COUNT(v.id) as vendor_count
      FROM vendor_categories vc
      LEFT JOIN vendors v ON vc.id = v.category_id AND v.is_active = true
      GROUP BY vc.id, vc.name, vc.description, vc.icon
      ORDER BY vc.name
    `;

    return { categories };
  }
);
