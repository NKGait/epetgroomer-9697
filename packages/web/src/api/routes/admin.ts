import { Hono } from "hono";
import { drizzle } from "drizzle-orm/d1";
import { eq, sql, desc } from "drizzle-orm";
import { user, groomerProfiles, services, appointments, guestBookings } from "../database/schema";

function slugify(name: string): string {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function randomSuffix(): string {
  return Math.random().toString(36).slice(2, 6);
}

const adminRoutes = new Hono();

// Admin-only middleware
adminRoutes.use("/*", async (c, next) => {
  const currentUser = c.get("user" as any);
  if (!currentUser || currentUser.role !== "admin") {
    return c.json({ error: "Forbidden" }, 403);
  }
  await next();
});

// GET /api/admin/stats — platform-wide stats
adminRoutes.get("/stats", async (c) => {
  try {
    const db = drizzle(c.env.DB);

    const [groomerCount] = await db
      .select({ count: sql<number>`count(*)` })
      .from(groomerProfiles);

    const [activeGroomerCount] = await db
      .select({ count: sql<number>`count(*)` })
      .from(groomerProfiles)
      .where(eq(groomerProfiles.isActive, true));

    const [appointmentCount] = await db
      .select({ count: sql<number>`count(*)` })
      .from(appointments);

    const [guestBookingCount] = await db
      .select({ count: sql<number>`count(*)` })
      .from(guestBookings);

    const [userCount] = await db
      .select({ count: sql<number>`count(*)` })
      .from(user);

    return c.json({
      stats: {
        totalGroomers: groomerCount?.count || 0,
        activeGroomers: activeGroomerCount?.count || 0,
        totalAppointments: (appointmentCount?.count || 0) + (guestBookingCount?.count || 0),
        totalUsers: userCount?.count || 0,
        mrr: (activeGroomerCount?.count || 0) * 20, // simplified
      },
    });
  } catch (e: any) {
    return c.json({ error: e.message }, 500);
  }
});

// GET /api/admin/groomers — all groomers with stats
adminRoutes.get("/groomers", async (c) => {
  try {
    const db = drizzle(c.env.DB);

    const groomers = await db
      .select({
        id: groomerProfiles.id,
        userId: groomerProfiles.userId,
        businessName: groomerProfiles.businessName,
        slug: groomerProfiles.slug,
        city: groomerProfiles.city,
        isActive: groomerProfiles.isActive,
        featured: groomerProfiles.featured,
        onboardingComplete: groomerProfiles.onboardingComplete,
        createdAt: groomerProfiles.createdAt,
      })
      .from(groomerProfiles)
      .orderBy(desc(groomerProfiles.createdAt));

    const enriched = await Promise.all(
      groomers.map(async (g) => {
        const [svcCount] = await db
          .select({ count: sql<number>`count(*)` })
          .from(services)
          .where(eq(services.groomerId, g.id));

        const [apptCount] = await db
          .select({ count: sql<number>`count(*)` })
          .from(appointments)
          .where(eq(appointments.groomerId, g.id));

        const [guestCount] = await db
          .select({ count: sql<number>`count(*)` })
          .from(guestBookings)
          .where(eq(guestBookings.groomerId, g.id));

        const [usr] = await db
          .select({ email: user.email })
          .from(user)
          .where(eq(user.id, g.userId));

        return {
          ...g,
          email: usr?.email || "",
          serviceCount: svcCount?.count || 0,
          totalBookings: (apptCount?.count || 0) + (guestCount?.count || 0),
        };
      })
    );

    return c.json({ groomers: enriched });
  } catch (e: any) {
    return c.json({ error: e.message }, 500);
  }
});

// PUT /api/admin/groomers/:id — toggle active/featured
adminRoutes.put("/groomers/:id", async (c) => {
  try {
    const db = drizzle(c.env.DB);
    const id = c.req.param("id");
    const body = await c.req.json();

    const updates: Record<string, any> = { updatedAt: new Date() };
    if (typeof body.isActive === "boolean") updates.isActive = body.isActive;
    if (typeof body.featured === "boolean") updates.featured = body.featured;

    await db.update(groomerProfiles).set(updates).where(eq(groomerProfiles.id, id));
    return c.json({ success: true });
  } catch (e: any) {
    return c.json({ error: e.message }, 500);
  }
});

// POST /api/admin/groomers — admin-assisted onboarding
adminRoutes.post("/groomers", async (c) => {
  try {
    const db = drizzle(c.env.DB);
    const body = await c.req.json();
    const { email, businessName, city, description } = body;

    if (!email || !businessName) {
      return c.json({ error: "email and businessName required" }, 400);
    }

    // Create user
    const userId = crypto.randomUUID();
    await db.insert(user).values({
      id: userId,
      name: businessName,
      email,
      emailVerified: false,
      role: "groomer",
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    // Create groomer profile
    const profileId = crypto.randomUUID();
    const slug = businessName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") + (city ? `-${city.toLowerCase().replace(/[^a-z0-9]+/g, "-")}` : "");

    await db.insert(groomerProfiles).values({
      id: profileId,
      userId,
      slug,
      businessName,
      description: description || null,
      city: city || null,
      isActive: true,
      onboardingComplete: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    return c.json({ userId, profileId, slug });
  } catch (e: any) {
    return c.json({ error: e.message }, 500);
  }
});

// POST /api/admin/import-groomers — bulk import from CSV/JSON
adminRoutes.post("/import-groomers", async (c) => {
  try {
    const db = drizzle(c.env.DB);
    const body = await c.req.json();

    if (!Array.isArray(body)) {
      return c.json({ error: "Expected JSON array" }, 400);
    }

    let imported = 0;
    let skipped = 0;
    const errors: string[] = [];

    for (const item of body) {
      try {
        const businessName = item.name || item.business_name || "";
        if (!businessName) {
          errors.push(`Skipped row: missing name`);
          continue;
        }

        // Map fields
        const address = item.full_address || item.address || null;
        const phone = item.phone || null;
        const googleRating = item.rating != null ? parseFloat(item.rating) : null;
        const googleReviewsCount = item.reviews != null ? parseInt(item.reviews) : null;
        const lat = item.latitude != null ? parseFloat(item.latitude) : null;
        const lng = item.longitude != null ? parseFloat(item.longitude) : null;
        const googlePlaceId = item.place_id || null;
        const website = item.site || item.website || null;

        // Working hours — accept string or object
        let workingHours: string | null = null;
        if (item.working_hours) {
          workingHours = typeof item.working_hours === "string"
            ? item.working_hours
            : JSON.stringify(item.working_hours);
        }

        // Photos — split by comma, take first 3
        let photoUrls: string | null = null;
        if (item.photos) {
          const photos = String(item.photos).split(",").map((p: string) => p.trim()).filter(Boolean).slice(0, 3);
          photoUrls = JSON.stringify(photos);
        } else if (item.photo_urls) {
          const arr = Array.isArray(item.photo_urls) ? item.photo_urls : JSON.parse(item.photo_urls);
          photoUrls = JSON.stringify(arr.slice(0, 3));
        }

        // Extract city from address if not provided
        const city = item.city || null;

        const now = new Date();

        if (googlePlaceId) {
          // Check if exists
          const [existing] = await db
            .select({ id: groomerProfiles.id })
            .from(groomerProfiles)
            .where(eq(groomerProfiles.googlePlaceId, googlePlaceId))
            .limit(1);

          if (existing) {
            // Upsert — update fields
            await db
              .update(groomerProfiles)
              .set({
                businessName,
                address,
                lat,
                lng,
                city,
                googleRating: googleRating || null,
                googleReviewsCount: googleReviewsCount || null,
                website,
                workingHours,
                photoUrls,
                updatedAt: now,
              })
              .where(eq(groomerProfiles.googlePlaceId, googlePlaceId));
            skipped++;
            continue;
          }
        }

        // Generate unique slug
        const base = slugify(businessName);
        const slug = `${base}-${randomSuffix()}`;
        const id = crypto.randomUUID();
        const icalSecret = crypto.randomUUID();

        await db.insert(groomerProfiles).values({
          id,
          userId: null,
          slug,
          businessName,
          address,
          lat,
          lng,
          city,
          googleRating: googleRating || null,
          googleReviewsCount: googleReviewsCount || null,
          googlePlaceId: googlePlaceId || null,
          website,
          workingHours,
          photoUrls,
          claimed: false,
          isActive: true,
          onboardingComplete: true,
          stripeConnected: false,
          icalSecret,
          createdAt: now,
          updatedAt: now,
        });

        imported++;
      } catch (rowErr: any) {
        errors.push(`Row error: ${rowErr.message}`);
      }
    }

    return c.json({ imported, skipped, errors });
  } catch (e: any) {
    return c.json({ error: e.message }, 500);
  }
});

export { adminRoutes };
