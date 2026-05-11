import { Hono } from "hono";
import { eq, and } from "drizzle-orm";
import { database } from "../database";
import { services, groomerProfiles } from "../database/schema";
import { authenticatedOnly, groomerOnly } from "../middleware/authentication";

export const serviceRoutes = new Hono();

// List services for current groomer
serviceRoutes.get("/", authenticatedOnly, groomerOnly, async (c) => {
  const user = c.get("user");
  const [profile] = await database
    .select()
    .from(groomerProfiles)
    .where(eq(groomerProfiles.userId, user.id))
    .limit(1);

  if (!profile) return c.json({ services: [] });

  const result = await database
    .select()
    .from(services)
    .where(eq(services.groomerId, profile.id));

  return c.json({ services: result });
});

// Create service
serviceRoutes.post("/", authenticatedOnly, groomerOnly, async (c) => {
  const user = c.get("user");
  const body = await c.req.json();

  const [profile] = await database
    .select()
    .from(groomerProfiles)
    .where(eq(groomerProfiles.userId, user.id))
    .limit(1);

  if (!profile) return c.json({ error: "No groomer profile" }, 400);

  const id = crypto.randomUUID();
  const now = new Date();

  await database.insert(services).values({
    id,
    groomerId: profile.id,
    name: body.name,
    description: body.description || null,
    durationMinutes: body.durationMinutes,
    price: body.price,
    petSizeCategory: body.petSizeCategory || "all",
    isActive: true,
    createdAt: now,
  });

  const [service] = await database
    .select()
    .from(services)
    .where(eq(services.id, id))
    .limit(1);

  return c.json({ service }, 201);
});

// Update service
serviceRoutes.put("/:id", authenticatedOnly, groomerOnly, async (c) => {
  const serviceId = c.req.param("id");
  const user = c.get("user");
  const body = await c.req.json();

  const [profile] = await database
    .select()
    .from(groomerProfiles)
    .where(eq(groomerProfiles.userId, user.id))
    .limit(1);

  if (!profile) return c.json({ error: "No groomer profile" }, 400);

  await database
    .update(services)
    .set(body)
    .where(and(eq(services.id, serviceId), eq(services.groomerId, profile.id)));

  const [service] = await database
    .select()
    .from(services)
    .where(eq(services.id, serviceId))
    .limit(1);

  return c.json({ service });
});

// Delete service
serviceRoutes.delete("/:id", authenticatedOnly, groomerOnly, async (c) => {
  const serviceId = c.req.param("id");
  const user = c.get("user");

  const [profile] = await database
    .select()
    .from(groomerProfiles)
    .where(eq(groomerProfiles.userId, user.id))
    .limit(1);

  if (!profile) return c.json({ error: "No groomer profile" }, 400);

  await database
    .delete(services)
    .where(and(eq(services.id, serviceId), eq(services.groomerId, profile.id)));

  return c.json({ success: true });
});
