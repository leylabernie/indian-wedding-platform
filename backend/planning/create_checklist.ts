import { api } from "encore.dev/api";
import { planningDB } from "./db";

export interface CreateChecklistRequest {
  customerEmail: string;
  weddingDate?: string;
  venueCity?: string;
  budgetTotal?: number;
  guestCount?: number;
}

export interface WeddingChecklist {
  id: number;
  customerEmail: string;
  weddingDate?: string;
  venueCity?: string;
  budgetTotal?: number;
  guestCount?: number;
  createdAt: string;
}

// Creates a new wedding checklist for a customer.
export const createChecklist = api<CreateChecklistRequest, WeddingChecklist>(
  { expose: true, method: "POST", path: "/planning/checklist" },
  async (req) => {
    // Create the wedding checklist
    const checklist = await planningDB.queryRow<any>`
      INSERT INTO wedding_checklists (
        customer_email, 
        wedding_date, 
        venue_city, 
        budget_total, 
        guest_count
      )
      VALUES (${req.customerEmail}, ${req.weddingDate || null}, ${req.venueCity || null}, ${req.budgetTotal || null}, ${req.guestCount || null})
      RETURNING *
    `;

    // Initialize customer checklist tasks
    await planningDB.exec`
      INSERT INTO customer_checklist_tasks (checklist_id, task_id, due_date)
      SELECT 
        ${checklist.id},
        ct.id,
        CASE 
          WHEN ${req.weddingDate} IS NOT NULL 
          THEN (DATE '${req.weddingDate}' - INTERVAL '1 week' * ct.timeline_weeks_before)
          ELSE NULL
        END
      FROM checklist_tasks ct
      WHERE ct.is_essential = true
    `;

    // Initialize budget categories if total budget is provided
    if (req.budgetTotal) {
      await planningDB.exec`
        INSERT INTO customer_budgets (checklist_id, category_id, allocated_amount)
        SELECT 
          ${checklist.id},
          bc.id,
          ROUND(${req.budgetTotal} * bc.typical_percentage / 100)
        FROM budget_categories bc
      `;
    }

    return {
      id: checklist.id,
      customerEmail: checklist.customer_email,
      weddingDate: checklist.wedding_date,
      venueCity: checklist.venue_city,
      budgetTotal: checklist.budget_total,
      guestCount: checklist.guest_count,
      createdAt: checklist.created_at,
    };
  }
);
