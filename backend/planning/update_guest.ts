import { api, APIError } from "encore.dev/api";
import { planningDB } from "./db";

export interface UpdateGuestRequest {
  guestId: number;
  name?: string;
  email?: string;
  phone?: string;
  address?: string;
  relationship?: string;
  side?: "bride" | "groom" | "mutual";
  invitationSent?: boolean;
  rsvpStatus?: "pending" | "attending" | "not_attending" | "maybe";
  plusOneAllowed?: boolean;
  plusOneName?: string;
  dietaryRestrictions?: string;
  notes?: string;
}

export interface UpdateGuestResponse {
  success: boolean;
  message: string;
}

// Updates guest information and RSVP status.
export const updateGuest = api<UpdateGuestRequest, UpdateGuestResponse>(
  { expose: true, method: "PUT", path: "/planning/guest/:guestId" },
  async (req) => {
    const { guestId, ...updates } = req;

    // Check if guest exists
    const existingGuest = await planningDB.queryRow<any>`
      SELECT id FROM guest_lists WHERE id = ${guestId}
    `;

    if (!existingGuest) {
      throw APIError.notFound("Guest not found");
    }

    // Build update query dynamically
    const updateFields: string[] = [];
    const updateValues: any[] = [];
    let paramIndex = 1;

    if (updates.name !== undefined) {
      updateFields.push(`name = $${paramIndex}`);
      updateValues.push(updates.name);
      paramIndex++;
    }

    if (updates.email !== undefined) {
      updateFields.push(`email = $${paramIndex}`);
      updateValues.push(updates.email);
      paramIndex++;
    }

    if (updates.phone !== undefined) {
      updateFields.push(`phone = $${paramIndex}`);
      updateValues.push(updates.phone);
      paramIndex++;
    }

    if (updates.address !== undefined) {
      updateFields.push(`address = $${paramIndex}`);
      updateValues.push(updates.address);
      paramIndex++;
    }

    if (updates.relationship !== undefined) {
      updateFields.push(`relationship = $${paramIndex}`);
      updateValues.push(updates.relationship);
      paramIndex++;
    }

    if (updates.side !== undefined) {
      updateFields.push(`side = $${paramIndex}`);
      updateValues.push(updates.side);
      paramIndex++;
    }

    if (updates.invitationSent !== undefined) {
      updateFields.push(`invitation_sent = $${paramIndex}`);
      updateValues.push(updates.invitationSent);
      paramIndex++;
    }

    if (updates.rsvpStatus !== undefined) {
      updateFields.push(`rsvp_status = $${paramIndex}`);
      updateValues.push(updates.rsvpStatus);
      paramIndex++;
    }

    if (updates.plusOneAllowed !== undefined) {
      updateFields.push(`plus_one_allowed = $${paramIndex}`);
      updateValues.push(updates.plusOneAllowed);
      paramIndex++;
    }

    if (updates.plusOneName !== undefined) {
      updateFields.push(`plus_one_name = $${paramIndex}`);
      updateValues.push(updates.plusOneName);
      paramIndex++;
    }

    if (updates.dietaryRestrictions !== undefined) {
      updateFields.push(`dietary_restrictions = $${paramIndex}`);
      updateValues.push(updates.dietaryRestrictions);
      paramIndex++;
    }

    if (updates.notes !== undefined) {
      updateFields.push(`notes = $${paramIndex}`);
      updateValues.push(updates.notes);
      paramIndex++;
    }

    if (updateFields.length === 0) {
      return { success: true, message: "No updates provided" };
    }

    const updateQuery = `
      UPDATE guest_lists 
      SET ${updateFields.join(', ')}
      WHERE id = $${paramIndex}
    `;
    updateValues.push(guestId);

    await planningDB.rawExec(updateQuery, ...updateValues);

    return { success: true, message: "Guest updated successfully" };
  }
);
