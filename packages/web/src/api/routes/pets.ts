import { Hono } from "hono";
import { eq, and } from "drizzle-orm";
import { database } from "../database";
import { pets, customers, groomerProfiles } from "../database/schema";
import { authenticatedOnly, groomerOnly } from "../middleware/authentication";

export const petRoutes = new Hono();

// List pets for a customer
petRoutes.get("/customer/:customerId", authenticatedOnly, groomerOnly, async (c) => {
  const customerId = c.req.param("customerId");
  const result = await database
    .select()
    .from(pets)
    .where(eq(pets.customerId, customerId));

  return c.json({ pets: result });
});

// Create pet
petRoutes.post("/", authenticatedOnly, groomerOnly, async (c) => {
  const body = await c.req.json();
  const id = crypto.randomUUID();
  const now = new Date();

  await database.insert(pets).values({
    id,
    customerId: body.customerId,
    name: body.name,
    breed: body.breed || null,
    weight: body.weight || null,
    age: body.age || null,
    behaviorNotes: body.behaviorNotes || null,
    createdAt: now,
  });

  const [pet] = await database
    .select()
    .from(pets)
    .where(eq(pets.id, id))
    .limit(1);

  return c.json({ pet }, 201);
});

// Update pet
petRoutes.put("/:id", authenticatedOnly, groomerOnly, async (c) => {
  const petId = c.req.param("id");
  const body = await c.req.json();

  await database
    .update(pets)
    .set(body)
    .where(eq(pets.id, petId));

  const [pet] = await database
    .select()
    .from(pets)
    .where(eq(pets.id, petId))
    .limit(1);

  return c.json({ pet });
});

// Delete pet
petRoutes.delete("/:id", authenticatedOnly, groomerOnly, async (c) => {
  const petId = c.req.param("id");
  await database.delete(pets).where(eq(pets.id, petId));
  return c.json({ success: true });
});
