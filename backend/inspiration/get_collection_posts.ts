import { api, APIError } from "encore.dev/api";
import { inspirationDB } from "./db";

export interface GetCollectionPostsParams {
  collectionId: number;
}

export interface CollectionPost {
  id: number;
  title: string;
  description: string;
  categoryName: string;
  imageUrl: string;
  tags: string[];
  styleTags: string[];
  colorPalette: string[];
  likesCount: number;
  viewsCount: number;
  createdBy?: string;
  createdAt: string;
}

export interface CollectionDetails {
  id: number;
  name: string;
  description: string;
  coverImageUrl?: string;
  createdBy?: string;
  postCount: number;
  posts: CollectionPost[];
}

// Retrieves posts from a specific inspiration collection.
export const getCollectionPosts = api<GetCollectionPostsParams, CollectionDetails>(
  { expose: true, method: "GET", path: "/inspiration/collections/:collectionId" },
  async ({ collectionId }) => {
    // Get collection details
    const collection = await inspirationDB.queryRow<any>`
      SELECT 
        ic.id,
        ic.name,
        ic.description,
        ic.cover_image_url,
        ic.created_by,
        COUNT(cp.post_id) as post_count
      FROM inspiration_collections ic
      LEFT JOIN collection_posts cp ON ic.id = cp.collection_id
      WHERE ic.id = ${collectionId} AND ic.is_public = true
      GROUP BY ic.id, ic.name, ic.description, ic.cover_image_url, ic.created_by
    `;

    if (!collection) {
      throw APIError.notFound("Collection not found");
    }

    // Get collection posts
    const posts = await inspirationDB.queryAll<any>`
      SELECT 
        ip.id,
        ip.title,
        ip.description,
        ic.name as category_name,
        ip.image_url,
        ip.tags,
        ip.style_tags,
        ip.color_palette,
        ip.likes_count,
        ip.views_count,
        ip.created_by,
        ip.created_at
      FROM collection_posts cp
      JOIN inspiration_posts ip ON cp.post_id = ip.id
      LEFT JOIN inspiration_categories ic ON ip.category_id = ic.id
      WHERE cp.collection_id = ${collectionId} AND ip.is_active = true
      ORDER BY cp.sort_order, cp.created_at
    `;

    const mappedPosts: CollectionPost[] = posts.map(p => ({
      id: p.id,
      title: p.title,
      description: p.description,
      categoryName: p.category_name || '',
      imageUrl: p.image_url,
      tags: p.tags || [],
      styleTags: p.style_tags || [],
      colorPalette: p.color_palette || [],
      likesCount: p.likes_count,
      viewsCount: p.views_count,
      createdBy: p.created_by,
      createdAt: p.created_at,
    }));

    return {
      id: collection.id,
      name: collection.name,
      description: collection.description,
      coverImageUrl: collection.cover_image_url,
      createdBy: collection.created_by,
      postCount: collection.post_count,
      posts: mappedPosts,
    };
  }
);
