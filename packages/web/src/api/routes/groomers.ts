import { Hono } from "hono";
import { eq } from "drizzle-orm";
import { database } from "../database";
import { groomerProfiles, user as userTable } from "../database/schema";
import { authenticatedOnly, groomerOnly } from "../middleware/authentication";

export const groomerRoutes = new Hono();

// Get current groomer's profile
groomerRoutes.get("/me", authenticatedOnly, groomerOnly, async (c) => {
  const currentUser = c.get("user");
  const [profile] = await database
    .select()
    .from(groomerProfiles)
    .where(eq(groomerProfiles.userId, currentUser.id))
    .limit(1);

  if (!profile) {
    return c.json({ profile: null }, 200);
  }
  return c.json({ profile });
});

// GET /api/groomers/me/ical-url — return iCal feed URL
groomerRoutes.get("/me/ical-url", authenticatedOnly, groomerOnly, async (c) => {
  const currentUser = c.get("user");
  const [profile] = await database
    .select({ icalSecret: groomerProfiles.icalSecret })
    .from(groomerProfiles)
    .where(eq(groomerProfiles.userId, currentUser.id))
    .limit(1);

  if (!profile?.icalSecret) {
    return c.json({ ical_url: null });
  }

  const url = new URL(c.req.url);
  const baseURL = `${url.protocol}//${url.host}`;
  return c.json({
    ical_url: `${baseURL}/api/cal/${profile.icalSecret}/appointments.ics`,
  });
});

// Create / complete onboarding
groomerRoutes.post("/onboarding", authenticatedOnly, async (c) => {
  const currentUser = c.get("user");
  const body = await c.req.json();
  const { businessName, description, address, workingHours } = body;

  const now = new Date();
  const slug = `${businessName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")}-${(address || "greece").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")}`;
  const id = crypto.randomUUID();

  // Update user role to groomer
  await database
    .update(userTable)
    .set({ role: "groomer", updatedAt: now })
    .where(eq(userTable.id, currentUser.id));

  // Check if profile already exists
  const [existing] = await database
    .select()
    .from(groomerProfiles)
    .where(eq(groomerProfiles.userId, currentUser.id))
    .limit(1);

  if (existing) {
    await database
      .update(groomerProfiles)
      .set({
        businessName,
        description,
        address,
        slug,
        workingHours: JSON.stringify(workingHours),
        onboardingComplete: true,
        updatedAt: now,
      })
      .where(eq(groomerProfiles.userId, currentUser.id));
    
    const [updated] = await database
      .select()
      .from(groomerProfiles)
      .where(eq(groomerProfiles.userId, currentUser.id))
      .limit(1);
    return c.json({ profile: updated });
  }

  await database.insert(groomerProfiles).values({
    id,
    userId: currentUser.id,
    slug,
    businessName,
    description: description || null,
    address: address || null,
    workingHours: JSON.stringify(workingHours),
    onboardingComplete: true,
    isActive: true,
    createdAt: now,
    updatedAt: now,
  });

  const [profile] = await database
    .select()
    .from(groomerProfiles)
    .where(eq(groomerProfiles.id, id))
    .limit(1);

  return c.json({ profile }, 201);
});

// Update profile
groomerRoutes.put("/me", authenticatedOnly, groomerOnly, async (c) => {
  const currentUser = c.get("user");
  const body = await c.req.json();
  const now = new Date();

  await database
    .update(groomerProfiles)
    .set({ ...body, updatedAt: now })
    .where(eq(groomerProfiles.userId, currentUser.id));

  const [profile] = await database
    .select()
    .from(groomerProfiles)
    .where(eq(groomerProfiles.userId, currentUser.id))
    .limit(1);

  return c.json({ profile });
});

// GET /api/groomers/me/ical-url — return iCal feed URL
groomerRoutes.get("/me/ical-url", authenticatedOnly, groomerOnly, async (c) => {
  const currentUser = c.get("user");
  const [profile] = await database
    .select({ icalSecret: groomerProfiles.icalSecret })
    .from(groomerProfiles)
    .where(eq(groomerProfiles.userId, currentUser.id))
    .limit(1);

  if (!profile?.icalSecret) {
    return c.json({ ical_url: null });
  }

  const url = new URL(c.req.url);
  const baseURL = `${url.protocol}//${url.host}`;
  return c.json({
    ical_url: `${baseURL}/api/cal/${profile.icalSecret}/appointments.ics`,
  });
});
