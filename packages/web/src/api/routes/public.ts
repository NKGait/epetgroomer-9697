import { Hono } from "hono";
import { drizzle } from "drizzle-orm/d1";
import { eq, and, like, or, desc, sql, gte, lte } from "drizzle-orm";
import { groomerProfiles, services, reviews, appointments, guestBookings } from "../database/schema";

const publicRoutes = new Hono();

// GET /api/public/groomers — list active groomers
publicRoutes.get("/groomers", async (c) => {
  try {
    const db = drizzle(c.env.DB);
    const city = c.req.query("city");
    const featured = c.req.query("featured");
    const limit = parseInt(c.req.query("limit") || "50");

    let conditions: any[] = [eq(groomerProfiles.isActive, true), eq(groomerProfiles.onboardingComplete, true)];
    if (city) {
      conditions.push(
        or(
          like(groomerProfiles.city, `%${city}%`),
          like(groomerProfiles.address, `%${city}%`)
        )
      );
    }
    if (featured === "true") {
      conditions.push(eq(groomerProfiles.featured, true));
    }

    const groomers = await db
      .select({
        id: groomerProfiles.id,
        businessName: groomerProfiles.businessName,
        slug: groomerProfiles.slug,
        city: groomerProfiles.city,
        description: groomerProfiles.description,
        logoUrl: groomerProfiles.logoUrl,
        photoUrls: groomerProfiles.photoUrls,
        googleRating: groomerProfiles.googleRating,
        googleReviewsCount: groomerProfiles.googleReviewsCount,
        claimed: groomerProfiles.claimed,
      })
      .from(groomerProfiles)
      .where(and(...conditions))
      .limit(limit);

    // Enrich with service count and avg rating
    const enriched = await Promise.all(
      groomers.map(async (g) => {
        const svcCount = await db
          .select({ count: sql<number>`count(*)` })
          .from(services)
          .where(and(eq(services.groomerId, g.id), eq(services.isActive, true)));

        const reviewData = await db
          .select({
            avg: sql<number>`avg(${reviews.rating})`,
            count: sql<number>`count(*)`,
          })
          .from(reviews)
          .innerJoin(appointments, eq(reviews.appointmentId, appointments.id))
          .where(eq(appointments.groomerId, g.id));

        return {
          ...g,
          serviceCount: svcCount[0]?.count || 0,
          avgRating: reviewData[0]?.avg || null,
          reviewCount: reviewData[0]?.count || 0,
          photoUrls: g.photoUrls ? (() => { try { return JSON.parse(g.photoUrls as string); } catch { return []; } })() : [],
        };
      })
    );

    return c.json({ groomers: enriched });
  } catch (e: any) {
    return c.json({ error: e.message }, 500);
  }
});

// GET /api/public/groomers/:slug — single groomer profile
publicRoutes.get("/groomers/:slug", async (c) => {
  try {
    const db = drizzle(c.env.DB);
    const slug = c.req.param("slug");

    const [groomer] = await db
      .select()
      .from(groomerProfiles)
      .where(and(eq(groomerProfiles.slug, slug), eq(groomerProfiles.isActive, true)));

    if (!groomer) return c.json({ error: "Groomer not found" }, 404);

    const svcList = await db
      .select()
      .from(services)
      .where(and(eq(services.groomerId, groomer.id), eq(services.isActive, true)));

    const reviewList = await db
      .select({
        id: reviews.id,
        rating: reviews.rating,
        comment: reviews.comment,
        createdAt: reviews.createdAt,
      })
      .from(reviews)
      .innerJoin(appointments, eq(reviews.appointmentId, appointments.id))
      .where(eq(appointments.groomerId, groomer.id))
      .orderBy(desc(reviews.createdAt))
      .limit(20);

    const reviewData = await db
      .select({
        avg: sql<number>`avg(${reviews.rating})`,
        count: sql<number>`count(*)`,
      })
      .from(reviews)
      .innerJoin(appointments, eq(reviews.appointmentId, appointments.id))
      .where(eq(appointments.groomerId, groomer.id));

    return c.json({
      groomer: {
        ...groomer,
        photoUrls: groomer.photoUrls ? (() => { try { return JSON.parse(groomer.photoUrls as string); } catch { return []; } })() : [],
        services: svcList,
        reviews: reviewList,
        avgRating: reviewData[0]?.avg || null,
        reviewCount: reviewData[0]?.count || 0,
      },
    });
  } catch (e: any) {
    return c.json({ error: e.message }, 500);
  }
});

// GET /api/public/groomers/:slug/availability — time slots for a date
publicRoutes.get("/groomers/:slug/availability", async (c) => {
  try {
    const db = drizzle(c.env.DB);
    const slug = c.req.param("slug");
    const date = c.req.query("date"); // YYYY-MM-DD
    const serviceId = c.req.query("serviceId");

    if (!date) return c.json({ error: "date required" }, 400);

    const [groomer] = await db
      .select()
      .from(groomerProfiles)
      .where(eq(groomerProfiles.slug, slug));

    if (!groomer) return c.json({ error: "Groomer not found" }, 404);

    // Get service duration
    let serviceDuration = 60;
    if (serviceId) {
      const [svc] = await db.select().from(services).where(eq(services.id, serviceId));
      if (svc) serviceDuration = svc.durationMinutes + (svc.bufferTimeMinutes || 0);
    }

    // Parse working hours
    let startHour = 9, endHour = 18;
    if (groomer.workingHours) {
      try {
        const hours = JSON.parse(groomer.workingHours);
        const dayOfWeekRaw = new Date(date + "T00:00:00").toLocaleDateString("en-US", { weekday: "long" });
        // Try both capitalized and lowercase keys
        const dayHours = hours[dayOfWeekRaw] || hours[dayOfWeekRaw.toLowerCase()];
        if (dayHours && dayHours.enabled !== false && dayHours.start && dayHours.end) {
          startHour = parseInt(dayHours.start.split(":")[0]);
          endHour = parseInt(dayHours.end.split(":")[0]);
        } else {
          // Closed day
          return c.json({ slots: [] });
        }
      } catch {}
    }

    // Get existing appointments for the date
    const dayStart = new Date(date + "T00:00:00Z");
    const dayEnd = new Date(date + "T23:59:59Z");

    const existingAppts = await db
      .select({ startTime: appointments.startTime, endTime: appointments.endTime })
      .from(appointments)
      .where(
        and(
          eq(appointments.groomerId, groomer.id),
          gte(appointments.startTime, dayStart),
          lte(appointments.startTime, dayEnd),
          sql`${appointments.status} != 'cancelled'`
        )
      );

    const existingGuest = await db
      .select({ startTime: guestBookings.startTime, endTime: guestBookings.endTime })
      .from(guestBookings)
      .where(
        and(
          eq(guestBookings.groomerId, groomer.id),
          gte(guestBookings.startTime, dayStart),
          lte(guestBookings.startTime, dayEnd),
          sql`${guestBookings.status} != 'cancelled'`
        )
      );

    const allBooked = [...existingAppts, ...existingGuest];

    // Generate slots in 30-min increments
    const slots: { time: string; available: boolean }[] = [];
    for (let h = startHour; h < endHour; h++) {
      for (let m = 0; m < 60; m += 30) {
        const slotStart = new Date(date + `T${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:00Z`);
        const slotEnd = new Date(slotStart.getTime() + serviceDuration * 60 * 1000);

        // Check if slot end is within working hours
        if (slotEnd.getUTCHours() > endHour || (slotEnd.getUTCHours() === endHour && slotEnd.getUTCMinutes() > 0)) {
          continue;
        }

        // Check if slot overlaps with any booked appointment
        const isBooked = allBooked.some((a) => {
          const aStart = new Date(a.startTime).getTime();
          const aEnd = new Date(a.endTime).getTime();
          return slotStart.getTime() < aEnd && slotEnd.getTime() > aStart;
        });

        // Check if slot is in the past
        const now = new Date();
        const isPast = slotStart.getTime() < now.getTime();

        slots.push({
          time: `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`,
          available: !isBooked && !isPast,
        });
      }
    }

    return c.json({ slots });
  } catch (e: any) {
    return c.json({ error: e.message }, 500);
  }
});

// POST /api/public/book — guest booking
publicRoutes.post("/book", async (c) => {
  try {
    const db = drizzle(c.env.DB);
    const body = await c.req.json();
    const { groomerSlug, serviceId, date, time, ownerName, ownerPhone, ownerEmail, petName, petBreed, petSize } = body;

    if (!groomerSlug || !serviceId || !date || !time || !ownerName || !ownerPhone || !petName) {
      return c.json({ error: "Missing required fields" }, 400);
    }

    const [groomer] = await db.select().from(groomerProfiles).where(eq(groomerProfiles.slug, groomerSlug));
    if (!groomer) return c.json({ error: "Groomer not found" }, 404);

    const [svc] = await db.select().from(services).where(eq(services.id, serviceId));
    if (!svc) return c.json({ error: "Service not found" }, 404);

    const startTime = new Date(`${date}T${time}:00Z`);
    const totalMinutes = svc.durationMinutes + (svc.bufferTimeMinutes || 0);
    const endTime = new Date(startTime.getTime() + totalMinutes * 60 * 1000);

    const id = crypto.randomUUID();

    await db.insert(guestBookings).values({
      id,
      groomerId: groomer.id,
      serviceId,
      petName,
      petBreed: petBreed || null,
      petSize: petSize || "medium",
      ownerName,
      ownerPhone,
      ownerEmail: ownerEmail || null,
      startTime,
      endTime,
      status: "pending",
      createdAt: new Date(),
    });

    return c.json({ bookingId: id, status: "pending" });
  } catch (e: any) {
    return c.json({ error: e.message }, 500);
  }
});

export { publicRoutes };
