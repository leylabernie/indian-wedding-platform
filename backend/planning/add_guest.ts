import { api, APIError } from "encore.dev/api";
import { planningDB } from "./db";

export interface AddGuestRequest {
  checklistId: number;
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  relationship?: string;
  side: "bride" | "groom" | "mutual";
  plusOneAllowed?: boolean;
  plusOneName?: string;
  dietaryRestrictions?: string;
  notes?: string;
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

// Adds a new guest to the wedding guest list.
export const addGuest = api<AddGuestRequest, Guest>(
  { expose: true, method: "POST", path: "/planning/guest" },
  async (req) => {
    // Verify checklist exists
    const checklist = await planningDB.queryRow<any>`
      SELECT id FROM wedding_checklists WHERE id = ${req.checklistId}
    `;

    if (!checklist) {
      throw APIError.notFound("Wedding checklist not found");
    }

    const guest = await planningDB.queryRow<any>`
      INSERT INTO guest_lists (
        checklist_id, name, email, phone, address, relationship, 
        side, plus_one_allowed, plus_one_name, dietary_restrictions, notes
      )
      VALUES (
        ${req.checklistId}, ${req.name}, ${req.email || null}, ${req.phone || null}, 
        ${req.address || null}, ${req.relationship || null}, ${req.side}, 
        ${req.plusOneAllowed || false}, ${req.plusOneName || null}, 
        ${req.dietaryRestrictions || null}, ${req.notes || null}
      )
      RETURNING *
    `;

    return {
      id: guest.id,
      name: guest.name,
      email: guest.email,
      phone: guest.phone,
      address: guest.address,
      relationship: guest.relationship,
      side: guest.side,
      invitationSent: guest.invitation_sent,
      rsvpStatus: guest.rsvp_status,
      plusOneAllowed: guest.plus_one_allowed,
      plusOneName: guest.plus_one_name,
      dietaryRestrictions: guest.dietary_restrictions,
      notes: guest.notes,
      createdAt: guest.created_at,
    };
  }
);
