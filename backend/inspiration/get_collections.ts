import { api } from "encore.dev/api";
import { inspirationDB } from "./db";

export interface InspirationCollection {
  id: number;
  name: string;
  description: string;
  coverImageUrl?: string;
  isPublic: boolean;
  isFeatured: boolean;
  createdBy?: string;
  postCount: number;
  createdAt: string;
}

export interface GetCollectionsResponse {
  collections: InspirationCollection[];
}

// Retrieves all inspiration collections.
export const getCollections = api<void, GetCollectionsResponse>(
  { expose: true, method: "GET", path: "/inspiration/collections" },
  async () => {
    const collections = await inspirationDB.queryAll<any>`
      SELECT 
        ic.id,
        ic.name,
        ic.description,
        ic.cover_image_url,
        ic.is_public,
        ic.is_featured,
        ic.created_by,
        ic.created_at,
        COUNT(cp.post_id) as post_count
      FROM inspiration_collections ic
      LEFT JOIN collection_posts cp ON ic.id = cp.collection_id
      WHERE ic.is_public = true
      GROUP BY ic.id, ic.name, ic.description, ic.cover_image_url, ic.is_public, ic.is_featured, ic.created_by, ic.created_at
      ORDER BY ic.is_featured DESC, ic.created_at DESC
    `;

    const mappedCollections: InspirationCollection[] = collections.map(c => ({
      id: c.id,
      name: c.name,
      description: c.description,
      coverImageUrl: c.cover_image_url,
      isPublic: c.is_public,
      isFeatured: c.is_featured,
      createdBy: c.created_by,
      postCount: c.post_count,
      createdAt: c.created_at,
    }));

    return { collections: mappedCollections };
  }
);
