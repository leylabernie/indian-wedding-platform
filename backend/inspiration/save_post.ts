import { api, APIError } from "encore.dev/api";
import { inspirationDB } from "./db";

export interface SavePostRequest {
  postId: number;
  userEmail: string;
}

export interface SavePostResponse {
  success: boolean;
  message: string;
  isSaved: boolean;
  savesCount: number;
}

// Saves or unsaves an inspiration post.
export const toggleSave = api<SavePostRequest, SavePostResponse>(
  { expose: true, method: "POST", path: "/inspiration/:postId/save" },
  async (req) => {
    // Check if post exists
    const post = await inspirationDB.queryRow<any>`
      SELECT id, saves_count FROM inspiration_posts 
      WHERE id = ${req.postId} AND is_active = true
    `;

    if (!post) {
      throw APIError.notFound("Inspiration post not found");
    }

    // Check if already saved
    const existingSave = await inspirationDB.queryRow<any>`
      SELECT id FROM user_saves 
      WHERE user_email = ${req.userEmail} AND post_id = ${req.postId}
    `;

    if (existingSave) {
      // Remove save
      await inspirationDB.exec`
        DELETE FROM user_saves 
        WHERE user_email = ${req.userEmail} AND post_id = ${req.postId}
      `;

      // Update saves count
      await inspirationDB.exec`
        UPDATE inspiration_posts 
        SET saves_count = saves_count - 1, updated_at = CURRENT_TIMESTAMP
        WHERE id = ${req.postId}
      `;

      return {
        success: true,
        message: "Post removed from saved items",
        isSaved: false,
        savesCount: post.saves_count - 1,
      };
    } else {
      // Add save
      await inspirationDB.exec`
        INSERT INTO user_saves (user_email, post_id)
        VALUES (${req.userEmail}, ${req.postId})
      `;

      // Update saves count
      await inspirationDB.exec`
        UPDATE inspiration_posts 
        SET saves_count = saves_count + 1, updated_at = CURRENT_TIMESTAMP
        WHERE id = ${req.postId}
      `;

      return {
        success: true,
        message: "Post saved",
        isSaved: true,
        savesCount: post.saves_count + 1,
      };
    }
  }
);
