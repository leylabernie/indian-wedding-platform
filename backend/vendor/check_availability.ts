import { api, APIError } from "encore.dev/api";
import { vendorDB } from "./db";

export interface CheckAvailabilityRequest {
  vendorId: number;
  date: string;
}

export interface AvailabilityResponse {
  isAvailable: boolean;
  date: string;
  notes?: string;
}

// Checks vendor availability for a specific date.
export const checkAvailability = api<CheckAvailabilityRequest, AvailabilityResponse>(
  { expose: true, method: "GET", path: "/vendor/:vendorId/availability" },
  async ({ vendorId, date }) => {
    // Check if vendor exists
    const vendor = await vendorDB.queryRow<any>`
      SELECT id FROM vendors WHERE id = ${vendorId} AND is_active = true
    `;

    if (!vendor) {
      throw APIError.notFound("Vendor not found");
    }

    // Check availability for the specific date
    const availability = await vendorDB.queryRow<any>`
      SELECT is_available, notes 
      FROM vendor_availability 
      WHERE vendor_id = ${vendorId} AND date = ${date}
    `;

    if (availability) {
      return {
        isAvailable: availability.is_available,
        date,
        notes: availability.notes,
      };
    }

    // If no specific availability record, assume available
    return {
      isAvailable: true,
      date,
    };
  }
);
