import { api, APIError } from "encore.dev/api";
import { Query } from "encore.dev/api";
import { planningDB } from "./db";

export interface GetChecklistParams {
  customerEmail: Query<string>;
}

export interface ChecklistTask {
  id: number;
  taskId: number;
  title: string;
  description: string;
  categoryName: string;
  categoryIcon: string;
  timelineWeeksBefore: number;
  estimatedCost: number;
  isEssential: boolean;
  tips: string;
  isCompleted: boolean;
  completedAt?: string;
  notes?: string;
  actualCost?: number;
  vendorName?: string;
  dueDate?: string;
}

export interface BudgetCategory {
  id: number;
  categoryId: number;
  name: string;
  allocatedAmount: number;
  spentAmount: number;
  remainingAmount: number;
  percentageUsed: number;
  notes?: string;
}

export interface ChecklistSummary {
  id: number;
  customerEmail: string;
  weddingDate?: string;
  venueCity?: string;
  budgetTotal?: number;
  guestCount?: number;
  totalTasks: number;
  completedTasks: number;
  progressPercentage: number;
  totalBudgetAllocated: number;
  totalBudgetSpent: number;
  budgetRemaining: number;
  tasks: ChecklistTask[];
  budget: BudgetCategory[];
}

// Retrieves the wedding checklist for a customer.
export const getChecklist = api<GetChecklistParams, ChecklistSummary>(
  { expose: true, method: "GET", path: "/planning/checklist" },
  async ({ customerEmail }) => {
    // Get the wedding checklist
    const checklist = await planningDB.queryRow<any>`
      SELECT * FROM wedding_checklists 
      WHERE customer_email = ${customerEmail}
      ORDER BY created_at DESC
      LIMIT 1
    `;

    if (!checklist) {
      throw APIError.notFound("Wedding checklist not found");
    }

    // Get checklist tasks
    const tasks = await planningDB.queryAll<any>`
      SELECT 
        cct.id,
        cct.task_id,
        ct.title,
        ct.description,
        cc.name as category_name,
        cc.icon as category_icon,
        ct.timeline_weeks_before,
        ct.estimated_cost,
        ct.is_essential,
        ct.tips,
        cct.is_completed,
        cct.completed_at,
        cct.notes,
        cct.actual_cost,
        cct.vendor_name,
        cct.due_date
      FROM customer_checklist_tasks cct
      JOIN checklist_tasks ct ON cct.task_id = ct.id
      JOIN checklist_categories cc ON ct.category_id = cc.id
      WHERE cct.checklist_id = ${checklist.id}
      ORDER BY cc.sort_order, ct.sort_order
    `;

    // Get budget information
    const budget = await planningDB.queryAll<any>`
      SELECT 
        cb.id,
        cb.category_id,
        bc.name,
        cb.allocated_amount,
        cb.spent_amount,
        cb.notes
      FROM customer_budgets cb
      JOIN budget_categories bc ON cb.category_id = bc.id
      WHERE cb.checklist_id = ${checklist.id}
      ORDER BY bc.sort_order
    `;

    // Calculate summary statistics
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.is_completed).length;
    const progressPercentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
    
    const totalBudgetAllocated = budget.reduce((sum, b) => sum + (b.allocated_amount || 0), 0);
    const totalBudgetSpent = budget.reduce((sum, b) => sum + (b.spent_amount || 0), 0);
    const budgetRemaining = totalBudgetAllocated - totalBudgetSpent;

    const mappedTasks: ChecklistTask[] = tasks.map(t => ({
      id: t.id,
      taskId: t.task_id,
      title: t.title,
      description: t.description,
      categoryName: t.category_name,
      categoryIcon: t.category_icon,
      timelineWeeksBefore: t.timeline_weeks_before,
      estimatedCost: t.estimated_cost || 0,
      isEssential: t.is_essential,
      tips: t.tips || '',
      isCompleted: t.is_completed,
      completedAt: t.completed_at,
      notes: t.notes,
      actualCost: t.actual_cost,
      vendorName: t.vendor_name,
      dueDate: t.due_date,
    }));

    const mappedBudget: BudgetCategory[] = budget.map(b => ({
      id: b.id,
      categoryId: b.category_id,
      name: b.name,
      allocatedAmount: b.allocated_amount,
      spentAmount: b.spent_amount,
      remainingAmount: b.allocated_amount - b.spent_amount,
      percentageUsed: b.allocated_amount > 0 ? Math.round((b.spent_amount / b.allocated_amount) * 100) : 0,
      notes: b.notes,
    }));

    return {
      id: checklist.id,
      customerEmail: checklist.customer_email,
      weddingDate: checklist.wedding_date,
      venueCity: checklist.venue_city,
      budgetTotal: checklist.budget_total,
      guestCount: checklist.guest_count,
      totalTasks,
      completedTasks,
      progressPercentage,
      totalBudgetAllocated,
      totalBudgetSpent,
      budgetRemaining,
      tasks: mappedTasks,
      budget: mappedBudget,
    };
  }
);
