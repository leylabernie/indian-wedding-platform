import { api, APIError } from "encore.dev/api";
import { vendorDB } from "./db";

export interface UpdateAvailabilityRequest {
  vendorId: number;
  date: string;
  isAvailable: boolean;
  notes?: string;
}

export interface UpdateAvailabilityResponse {
  success: boolean;
  message: string;
}

// Updates vendor availability for a specific date.
export const updateAvailability = api<UpdateAvailabilityRequest, UpdateAvailabilityResponse>(
  { expose: true, method: "PUT", path: "/vendor/:vendorId/availability" },
  async (req) => {
    // Check if vendor exists
    const vendor = await vendorDB.queryRow<any>`
      SELECT id FROM vendors WHERE id = ${req.vendorId} AND is_active = true
    `;

    if (!vendor) {
      throw APIError.notFound("Vendor not found");
    }

    // Upsert availability record
    await vendorDB.exec`
      INSERT INTO vendor_availability (vendor_id, date, is_available, notes)
      VALUES (${req.vendorId}, ${req.date}, ${req.isAvailable}, ${req.notes || null})
      ON CONFLICT (vendor_id, date) 
      DO UPDATE SET 
        is_available = EXCLUDED.is_available,
        notes = EXCLUDED.notes
    `;

    return {
      success: true,
      message: "Availability updated successfully",
    };
  }
);
