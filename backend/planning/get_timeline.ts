import { api, APIError } from "encore.dev/api";
import { Query } from "encore.dev/api";
import { planningDB } from "./db";

export interface GetTimelineParams {
  checklistId: Query<number>;
}

export interface TimelineEvent {
  id: number;
  taskId: number;
  title: string;
  description: string;
  categoryName: string;
  categoryIcon: string;
  dueDate?: string;
  isCompleted: boolean;
  completedAt?: string;
  isEssential: boolean;
  timelineWeeksBefore: number;
  estimatedCost: number;
  actualCost?: number;
  vendorName?: string;
  notes?: string;
}

export interface TimelineResponse {
  weddingDate?: string;
  daysUntilWedding: number;
  events: TimelineEvent[];
  upcomingEvents: TimelineEvent[];
  overdueEvents: TimelineEvent[];
}

// Retrieves the wedding planning timeline with upcoming and overdue events.
export const getTimeline = api<GetTimelineParams, TimelineResponse>(
  { expose: true, method: "GET", path: "/planning/timeline" },
  async ({ checklistId }) => {
    // Get checklist details
    const checklist = await planningDB.queryRow<any>`
      SELECT wedding_date FROM wedding_checklists WHERE id = ${checklistId}
    `;

    if (!checklist) {
      throw APIError.notFound("Wedding checklist not found");
    }

    // Get all timeline events
    const events = await planningDB.queryAll<any>`
      SELECT 
        cct.id,
        cct.task_id,
        ct.title,
        ct.description,
        cc.name as category_name,
        cc.icon as category_icon,
        cct.due_date,
        cct.is_completed,
        cct.completed_at,
        ct.is_essential,
        ct.timeline_weeks_before,
        ct.estimated_cost,
        cct.actual_cost,
        cct.vendor_name,
        cct.notes
      FROM customer_checklist_tasks cct
      JOIN checklist_tasks ct ON cct.task_id = ct.id
      JOIN checklist_categories cc ON ct.category_id = cc.id
      WHERE cct.checklist_id = ${checklistId}
      ORDER BY cct.due_date ASC NULLS LAST, ct.timeline_weeks_before DESC
    `;

    const currentDate = new Date();
    const weddingDate = checklist.wedding_date ? new Date(checklist.wedding_date) : null;
    const daysUntilWedding = weddingDate 
      ? Math.ceil((weddingDate.getTime() - currentDate.getTime()) / (1000 * 60 * 60 * 24))
      : 0;

    const mappedEvents: TimelineEvent[] = events.map(e => ({
      id: e.id,
      taskId: e.task_id,
      title: e.title,
      description: e.description,
      categoryName: e.category_name,
      categoryIcon: e.category_icon,
      dueDate: e.due_date,
      isCompleted: e.is_completed,
      completedAt: e.completed_at,
      isEssential: e.is_essential,
      timelineWeeksBefore: e.timeline_weeks_before,
      estimatedCost: e.estimated_cost || 0,
      actualCost: e.actual_cost,
      vendorName: e.vendor_name,
      notes: e.notes,
    }));

    // Filter upcoming events (due within next 30 days and not completed)
    const upcomingEvents = mappedEvents.filter(event => {
      if (event.isCompleted || !event.dueDate) return false;
      const dueDate = new Date(event.dueDate);
      const daysDiff = Math.ceil((dueDate.getTime() - currentDate.getTime()) / (1000 * 60 * 60 * 24));
      return daysDiff >= 0 && daysDiff <= 30;
    });

    // Filter overdue events (past due date and not completed)
    const overdueEvents = mappedEvents.filter(event => {
      if (event.isCompleted || !event.dueDate) return false;
      const dueDate = new Date(event.dueDate);
      return dueDate < currentDate;
    });

    return {
      weddingDate: checklist.wedding_date,
      daysUntilWedding: Math.max(0, daysUntilWedding),
      events: mappedEvents,
      upcomingEvents,
      overdueEvents,
    };
  }
);
