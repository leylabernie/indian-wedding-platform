import { api, APIError } from "encore.dev/api";
import { Query } from "encore.dev/api";
import { planningDB } from "./db";

export interface GetGuestsParams {
  checklistId: Query<number>;
  side?: Query<string>;
  rsvpStatus?: Query<string>;
}

export interface Guest {
  id: number;
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  relationship?: string;
  side: string;
  invitationSent: boolean;
  rsvpStatus: string;
  plusOneAllowed: boolean;
  plusOneName?: string;
  dietaryRestrictions?: string;
  notes?: string;
  createdAt: string;
}

export interface GuestListSummary {
  totalGuests: number;
  brideGuests: number;
  groomGuests: number;
  mutualGuests: number;
  attendingGuests: number;
  notAttendingGuests: number;
  pendingRsvp: number;
  invitationsSent: number;
  guests: Guest[];
}

// Retrieves the guest list for a wedding checklist.
export const getGuests = api<GetGuestsParams, GuestListSummary>(
  { expose: true, method: "GET", path: "/planning/guests" },
  async ({ checklistId, side, rsvpStatus }) => {
    // Verify checklist exists
    const checklist = await planningDB.queryRow<any>`
      SELECT id FROM wedding_checklists WHERE id = ${checklistId}
    `;

    if (!checklist) {
      throw APIError.notFound("Wedding checklist not found");
    }

    let whereConditions = [`checklist_id = ${checklistId}`];
    let queryParams: any[] = [];
    let paramIndex = 1;

    if (side) {
      whereConditions.push(`side = $${paramIndex}`);
      queryParams.push(side);
      paramIndex++;
    }

    if (rsvpStatus) {
      whereConditions.push(`rsvp_status = $${paramIndex}`);
      queryParams.push(rsvpStatus);
      paramIndex++;
    }

    const whereClause = whereConditions.join(" AND ");

    const guests = await planningDB.rawQueryAll<any>(
      `SELECT * FROM guest_lists WHERE ${whereClause} ORDER BY name`,
      ...queryParams
    );

    // Get summary statistics
    const stats = await planningDB.queryRow<any>`
      SELECT 
        COUNT(*) as total_guests,
        COUNT(CASE WHEN side = 'bride' THEN 1 END) as bride_guests,
        COUNT(CASE WHEN side = 'groom' THEN 1 END) as groom_guests,
        COUNT(CASE WHEN side = 'mutual' THEN 1 END) as mutual_guests,
        COUNT(CASE WHEN rsvp_status = 'attending' THEN 1 END) as attending_guests,
        COUNT(CASE WHEN rsvp_status = 'not_attending' THEN 1 END) as not_attending_guests,
        COUNT(CASE WHEN rsvp_status = 'pending' THEN 1 END) as pending_rsvp,
        COUNT(CASE WHEN invitation_sent = true THEN 1 END) as invitations_sent
      FROM guest_lists 
      WHERE checklist_id = ${checklistId}
    `;

    const mappedGuests: Guest[] = guests.map(g => ({
      id: g.id,
      name: g.name,
      email: g.email,
      phone: g.phone,
      address: g.address,
      relationship: g.relationship,
      side: g.side,
      invitationSent: g.invitation_sent,
      rsvpStatus: g.rsvp_status,
      plusOneAllowed: g.plus_one_allowed,
      plusOneName: g.plus_one_name,
      dietaryRestrictions: g.dietary_restrictions,
      notes: g.notes,
      createdAt: g.created_at,
    }));

    return {
      totalGuests: stats.total_guests,
      brideGuests: stats.bride_guests,
      groomGuests: stats.groom_guests,
      mutualGuests: stats.mutual_guests,
      attendingGuests: stats.attending_guests,
      notAttendingGuests: stats.not_attending_guests,
      pendingRsvp: stats.pending_rsvp,
      invitationsSent: stats.invitations_sent,
      guests: mappedGuests,
    };
  }
);
