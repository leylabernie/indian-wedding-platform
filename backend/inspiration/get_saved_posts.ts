import { api } from "encore.dev/api";
import { Query } from "encore.dev/api";
import { inspirationDB } from "./db";

export interface GetSavedPostsParams {
  userEmail: Query<string>;
}

export interface SavedPost {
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
  savedAt: string;
}

export interface SavedPostsResponse {
  posts: SavedPost[];
  totalSaved: number;
}

// Retrieves user's saved inspiration posts.
export const getSavedPosts = api<GetSavedPostsParams, SavedPostsResponse>(
  { expose: true, method: "GET", path: "/inspiration/saved" },
  async ({ userEmail }) => {
    const savedPosts = await inspirationDB.queryAll<any>`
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
        us.created_at as saved_at
      FROM user_saves us
      JOIN inspiration_posts ip ON us.post_id = ip.id
      LEFT JOIN inspiration_categories ic ON ip.category_id = ic.id
      WHERE us.user_email = ${userEmail} AND ip.is_active = true
      ORDER BY us.created_at DESC
    `;

    const mappedPosts: SavedPost[] = savedPosts.map(p => ({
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
      savedAt: p.saved_at,
    }));

    return {
      posts: mappedPosts,
      totalSaved: mappedPosts.length,
    };
  }
);
