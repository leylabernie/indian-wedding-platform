import { api, APIError } from "encore.dev/api";
import { inspirationDB } from "./db";

export interface LikePostRequest {
  postId: number;
  userEmail: string;
}

export interface LikePostResponse {
  success: boolean;
  message: string;
  isLiked: boolean;
  likesCount: number;
}

// Likes or unlikes an inspiration post.
export const toggleLike = api<LikePostRequest, LikePostResponse>(
  { expose: true, method: "POST", path: "/inspiration/:postId/like" },
  async (req) => {
    // Check if post exists
    const post = await inspirationDB.queryRow<any>`
      SELECT id, likes_count FROM inspiration_posts 
      WHERE id = ${req.postId} AND is_active = true
    `;

    if (!post) {
      throw APIError.notFound("Inspiration post not found");
    }

    // Check if already liked
    const existingLike = await inspirationDB.queryRow<any>`
      SELECT id FROM user_likes 
      WHERE user_email = ${req.userEmail} AND post_id = ${req.postId}
    `;

    if (existingLike) {
      // Remove like
      await inspirationDB.exec`
        DELETE FROM user_likes 
        WHERE user_email = ${req.userEmail} AND post_id = ${req.postId}
      `;

      // Update likes count
      await inspirationDB.exec`
        UPDATE inspiration_posts 
        SET likes_count = likes_count - 1, updated_at = CURRENT_TIMESTAMP
        WHERE id = ${req.postId}
      `;

      return {
        success: true,
        message: "Post unliked",
        isLiked: false,
        likesCount: post.likes_count - 1,
      };
    } else {
      // Add like
      await inspirationDB.exec`
        INSERT INTO user_likes (user_email, post_id)
        VALUES (${req.userEmail}, ${req.postId})
      `;

      // Update likes count
      await inspirationDB.exec`
        UPDATE inspiration_posts 
        SET likes_count = likes_count + 1, updated_at = CURRENT_TIMESTAMP
        WHERE id = ${req.postId}
      `;

      return {
        success: true,
        message: "Post liked",
        isLiked: true,
        likesCount: post.likes_count + 1,
      };
    }
  }
);
