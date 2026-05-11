import { Hono } from "hono";
import { eq, and, like, or } from "drizzle-orm";
import { database } from "../database";
import { customers, groomerProfiles, pets, appointments, services } from "../database/schema";
import { authenticatedOnly, groomerOnly } from "../middleware/authentication";

export const customerRoutes = new Hono();

// List customers for current groomer
customerRoutes.get("/", authenticatedOnly, groomerOnly, async (c) => {
  const user = c.get("user");
  const search = c.req.query("search") || "";

  const [profile] = await database
    .select()
    .from(groomerProfiles)
    .where(eq(groomerProfiles.userId, user.id))
    .limit(1);

  if (!profile) return c.json({ customers: [] });

  let query = database
    .select()
    .from(customers)
    .where(
      search
        ? and(
            eq(customers.groomerId, profile.id),
            or(
              like(customers.name, `%${search}%`),
              like(customers.phone, `%${search}%`),
              like(customers.email, `%${search}%`)
            )
          )
        : eq(customers.groomerId, profile.id)
    );

  const result = await query;
  return c.json({ customers: result });
});

// Get single customer with pets and appointment history
customerRoutes.get("/:id", authenticatedOnly, groomerOnly, async (c) => {
  const customerId = c.req.param("id");
  const user = c.get("user");

  const [profile] = await database
    .select()
    .from(groomerProfiles)
    .where(eq(groomerProfiles.userId, user.id))
    .limit(1);

  if (!profile) return c.json({ error: "No groomer profile" }, 400);

  const [customer] = await database
    .select()
    .from(customers)
    .where(and(eq(customers.id, customerId), eq(customers.groomerId, profile.id)))
    .limit(1);

  if (!customer) return c.json({ error: "Customer not found" }, 404);

  const customerPets = await database
    .select()
    .from(pets)
    .where(eq(pets.customerId, customerId));

  const customerAppointments = await database
    .select({
      id: appointments.id,
      startTime: appointments.startTime,
      endTime: appointments.endTime,
      status: appointments.status,
      paymentStatus: appointments.paymentStatus,
      notes: appointments.notes,
      serviceName: services.name,
      petId: appointments.petId,
    })
    .from(appointments)
    .leftJoin(services, eq(appointments.serviceId, services.id))
    .where(and(eq(appointments.customerId, customerId), eq(appointments.groomerId, profile.id)))
    .orderBy(appointments.startTime);

  return c.json({ customer, pets: customerPets, appointments: customerAppointments });
});

// Create customer
customerRoutes.post("/", authenticatedOnly, groomerOnly, async (c) => {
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

  await database.insert(customers).values({
    id,
    groomerId: profile.id,
    name: body.name,
    phone: body.phone || null,
    email: body.email || null,
    notes: body.notes || null,
    createdAt: now,
  });

  const [customer] = await database
    .select()
    .from(customers)
    .where(eq(customers.id, id))
    .limit(1);

  return c.json({ customer }, 201);
});

// Update customer
customerRoutes.put("/:id", authenticatedOnly, groomerOnly, async (c) => {
  const customerId = c.req.param("id");
  const user = c.get("user");
  const body = await c.req.json();

  const [profile] = await database
    .select()
    .from(groomerProfiles)
    .where(eq(groomerProfiles.userId, user.id))
    .limit(1);

  if (!profile) return c.json({ error: "No groomer profile" }, 400);

  await database
    .update(customers)
    .set(body)
    .where(and(eq(customers.id, customerId), eq(customers.groomerId, profile.id)));

  const [customer] = await database
    .select()
    .from(customers)
    .where(eq(customers.id, customerId))
    .limit(1);

  return c.json({ customer });
});

// Delete customer
customerRoutes.delete("/:id", authenticatedOnly, groomerOnly, async (c) => {
  const customerId = c.req.param("id");
  const user = c.get("user");

  const [profile] = await database
    .select()
    .from(groomerProfiles)
    .where(eq(groomerProfiles.userId, user.id))
    .limit(1);

  if (!profile) return c.json({ error: "No groomer profile" }, 400);

  await database
    .delete(customers)
    .where(and(eq(customers.id, customerId), eq(customers.groomerId, profile.id)));

  return c.json({ success: true });
});
