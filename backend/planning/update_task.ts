import { api, APIError } from "encore.dev/api";
import { planningDB } from "./db";

export interface UpdateTaskRequest {
  taskId: number;
  isCompleted?: boolean;
  notes?: string;
  actualCost?: number;
  vendorName?: string;
  dueDate?: string;
}

export interface UpdateTaskResponse {
  success: boolean;
  message: string;
}

// Updates a checklist task with completion status and details.
export const updateTask = api<UpdateTaskRequest, UpdateTaskResponse>(
  { expose: true, method: "PUT", path: "/planning/task/:taskId" },
  async (req) => {
    const { taskId, ...updates } = req;

    // Check if task exists
    const existingTask = await planningDB.queryRow<any>`
      SELECT id FROM customer_checklist_tasks WHERE id = ${taskId}
    `;

    if (!existingTask) {
      throw APIError.notFound("Task not found");
    }

    // Build update query dynamically
    const updateFields: string[] = [];
    const updateValues: any[] = [];
    let paramIndex = 1;

    if (updates.isCompleted !== undefined) {
      updateFields.push(`is_completed = $${paramIndex}`);
      updateValues.push(updates.isCompleted);
      paramIndex++;

      if (updates.isCompleted) {
        updateFields.push(`completed_at = CURRENT_TIMESTAMP`);
      } else {
        updateFields.push(`completed_at = NULL`);
      }
    }

    if (updates.notes !== undefined) {
      updateFields.push(`notes = $${paramIndex}`);
      updateValues.push(updates.notes);
      paramIndex++;
    }

    if (updates.actualCost !== undefined) {
      updateFields.push(`actual_cost = $${paramIndex}`);
      updateValues.push(updates.actualCost);
      paramIndex++;
    }

    if (updates.vendorName !== undefined) {
      updateFields.push(`vendor_name = $${paramIndex}`);
      updateValues.push(updates.vendorName);
      paramIndex++;
    }

    if (updates.dueDate !== undefined) {
      updateFields.push(`due_date = $${paramIndex}`);
      updateValues.push(updates.dueDate);
      paramIndex++;
    }

    if (updateFields.length === 0) {
      return { success: true, message: "No updates provided" };
    }

    const updateQuery = `
      UPDATE customer_checklist_tasks 
      SET ${updateFields.join(', ')}
      WHERE id = $${paramIndex}
    `;
    updateValues.push(taskId);

    await planningDB.rawExec(updateQuery, ...updateValues);

    // If actual cost was updated, update the budget spent amount
    if (updates.actualCost !== undefined) {
      await planningDB.exec`
        UPDATE customer_budgets cb
        SET spent_amount = (
          SELECT COALESCE(SUM(cct.actual_cost), 0)
          FROM customer_checklist_tasks cct
          JOIN checklist_tasks ct ON cct.task_id = ct.id
          JOIN checklist_categories cc ON ct.category_id = cc.id
          WHERE cct.checklist_id = cb.checklist_id 
            AND cc.name = (
              SELECT cc2.name 
              FROM customer_checklist_tasks cct2
              JOIN checklist_tasks ct2 ON cct2.task_id = ct2.id
              JOIN checklist_categories cc2 ON ct2.category_id = cc2.id
              WHERE cct2.id = ${taskId}
            )
        ),
        updated_at = CURRENT_TIMESTAMP
        WHERE cb.checklist_id = (
          SELECT checklist_id FROM customer_checklist_tasks WHERE id = ${taskId}
        )
        AND cb.category_id = (
          SELECT cc.id
          FROM customer_checklist_tasks cct
          JOIN checklist_tasks ct ON cct.task_id = ct.id
          JOIN checklist_categories cc ON ct.category_id = cc.id
          WHERE cct.id = ${taskId}
        )
      `;
    }

    return { success: true, message: "Task updated successfully" };
  }
);
