import { api, APIError } from "encore.dev/api";
import { Query } from "encore.dev/api";
import { vendorDB } from "./db";

export interface GetAvailabilityCalendarParams {
  vendorId: number;
  startDate?: Query<string>;
  endDate?: Query<string>;
}

export interface AvailabilityDay {
  date: string;
  isAvailable: boolean;
  notes?: string;
}

export interface AvailabilityCalendarResponse {
  vendorId: number;
  startDate: string;
  endDate: string;
  availability: AvailabilityDay[];
}

// Retrieves vendor availability calendar for a date range.
export const getAvailabilityCalendar = api<GetAvailabilityCalendarParams, AvailabilityCalendarResponse>(
  { expose: true, method: "GET", path: "/vendor/:vendorId/availability/calendar" },
  async ({ vendorId, startDate, endDate }) => {
    // Check if vendor exists
    const vendor = await vendorDB.queryRow<any>`
      SELECT id FROM vendors WHERE id = ${vendorId} AND is_active = true
    `;

    if (!vendor) {
      throw APIError.notFound("Vendor not found");
    }

    // Default to next 3 months if no date range provided
    const start = startDate || new Date().toISOString().split('T')[0];
    const end = endDate || new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    // Get availability records for the date range
    const availabilityRecords = await vendorDB.queryAll<any>`
      SELECT date, is_available, notes
      FROM vendor_availability
      WHERE vendor_id = ${vendorId} 
        AND date >= ${start} 
        AND date <= ${end}
      ORDER BY date
    `;

    // Generate all dates in range and map availability
    const availability: AvailabilityDay[] = [];
    const currentDate = new Date(start);
    const endDateObj = new Date(end);

    while (currentDate <= endDateObj) {
      const dateStr = currentDate.toISOString().split('T')[0];
      const record = availabilityRecords.find(r => r.date === dateStr);
      
      availability.push({
        date: dateStr,
        isAvailable: record ? record.is_available : true, // Default to available
        notes: record?.notes,
      });

      currentDate.setDate(currentDate.getDate() + 1);
    }

    return {
      vendorId,
      startDate: start,
      endDate: end,
      availability,
    };
  }
);
