import { api, APIError } from "encore.dev/api";
import { planningDB } from "./db";

export interface UpdateBudgetRequest {
  budgetId: number;
  allocatedAmount?: number;
  spentAmount?: number;
  notes?: string;
}

export interface UpdateBudgetResponse {
  success: boolean;
  message: string;
}

// Updates budget allocation and spending for a category.
export const updateBudget = api<UpdateBudgetRequest, UpdateBudgetResponse>(
  { expose: true, method: "PUT", path: "/planning/budget/:budgetId" },
  async (req) => {
    const { budgetId, ...updates } = req;

    // Check if budget exists
    const existingBudget = await planningDB.queryRow<any>`
      SELECT id FROM customer_budgets WHERE id = ${budgetId}
    `;

    if (!existingBudget) {
      throw APIError.notFound("Budget category not found");
    }

    // Build update query dynamically
    const updateFields: string[] = [];
    const updateValues: any[] = [];
    let paramIndex = 1;

    if (updates.allocatedAmount !== undefined) {
      updateFields.push(`allocated_amount = $${paramIndex}`);
      updateValues.push(updates.allocatedAmount);
      paramIndex++;
    }

    if (updates.spentAmount !== undefined) {
      updateFields.push(`spent_amount = $${paramIndex}`);
      updateValues.push(updates.spentAmount);
      paramIndex++;
    }

    if (updates.notes !== undefined) {
      updateFields.push(`notes = $${paramIndex}`);
      updateValues.push(updates.notes);
      paramIndex++;
    }

    updateFields.push(`updated_at = CURRENT_TIMESTAMP`);

    if (updateFields.length === 1) { // Only timestamp update
      return { success: true, message: "No updates provided" };
    }

    const updateQuery = `
      UPDATE customer_budgets 
      SET ${updateFields.join(', ')}
      WHERE id = $${paramIndex}
    `;
    updateValues.push(budgetId);

    await planningDB.rawExec(updateQuery, ...updateValues);

    return { success: true, message: "Budget updated successfully" };
  }
);
