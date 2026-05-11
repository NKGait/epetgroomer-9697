import { Hono } from "hono";
import { drizzle } from "drizzle-orm/d1";
import { eq, and, sql } from "drizzle-orm";
import { groomerProfiles, appointments, services, customers, pets } from "../database/schema";

const icalRoutes = new Hono();

function formatICalDate(date: Date): string {
  return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

function escapeICalText(text: string): string {
  return text.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
}

// GET /api/cal/:ical_secret/appointments.ics
icalRoutes.get("/:ical_secret/appointments.ics", async (c) => {
  try {
    const db = drizzle(c.env.DB);
    const icalSecret = c.req.param("ical_secret");

    const [groomer] = await db
      .select({ id: groomerProfiles.id, businessName: groomerProfiles.businessName })
      .from(groomerProfiles)
      .where(eq(groomerProfiles.icalSecret, icalSecret))
      .limit(1);

    if (!groomer) {
      return c.text("Not found", 404);
    }

    // Fetch appointments with related data
    const appts = await db
      .select({
        id: appointments.id,
        startTime: appointments.startTime,
        endTime: appointments.endTime,
        notes: appointments.notes,
        status: appointments.status,
        serviceName: services.name,
        durationMinutes: services.durationMinutes,
        bufferTimeMinutes: services.bufferTimeMinutes,
        customerName: customers.name,
        petName: pets.name,
      })
      .from(appointments)
      .leftJoin(services, eq(appointments.serviceId, services.id))
      .leftJoin(customers, eq(appointments.customerId, customers.id))
      .leftJoin(pets, eq(appointments.petId, pets.id))
      .where(
        and(
          eq(appointments.groomerId, groomer.id),
          sql`${appointments.status} != 'cancelled'`
        )
      );

    const lines: string[] = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//ePetGroomers//ePetGroomers//EL",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
      `X-WR-CALNAME:ePetGroomers Ραντεβού`,
      "X-WR-TIMEZONE:Europe/Athens",
      "X-WR-CALDESC:Ραντεβού ePetGroomers",
    ];

    for (const appt of appts) {
      const start = new Date(appt.startTime);
      const durationMs = ((appt.durationMinutes || 60) + (appt.bufferTimeMinutes || 0)) * 60 * 1000;
      const end = new Date(start.getTime() + durationMs);

      const summary = escapeICalText(
        `Ραντεβού: ${appt.serviceName || "Υπηρεσία"} - ${appt.petName || appt.customerName || "Πελάτης"}`
      );
      const description = appt.notes ? escapeICalText(appt.notes) : "";

      lines.push("BEGIN:VEVENT");
      lines.push(`UID:${appt.id}@epetgroomers.gr`);
      lines.push(`DTSTART:${formatICalDate(start)}`);
      lines.push(`DTEND:${formatICalDate(end)}`);
      lines.push(`SUMMARY:${summary}`);
      if (description) lines.push(`DESCRIPTION:${description}`);
      lines.push(`STATUS:CONFIRMED`);
      lines.push(`DTSTAMP:${formatICalDate(new Date())}`);
      lines.push("END:VEVENT");
    }

    lines.push("END:VCALENDAR");

    const icsContent = lines.join("\r\n") + "\r\n";

    return new Response(icsContent, {
      headers: {
        "Content-Type": "text/calendar; charset=utf-8",
        "Content-Disposition": "attachment; filename=epetgroomers.ics",
        "Cache-Control": "no-cache, no-store, must-revalidate",
      },
    });
  } catch (e: any) {
    return c.text(`Error: ${e.message}`, 500);
  }
});

export { icalRoutes };
