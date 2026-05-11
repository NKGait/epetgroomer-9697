import { Hono } from "hono";
import { eq, and, gte, lte, desc } from "drizzle-orm";
import { database } from "../database";
import { appointments, groomerProfiles, customers, pets, services } from "../database/schema";
import { authenticatedOnly, groomerOnly } from "../middleware/authentication";

export const appointmentRoutes = new Hono();

// List appointments with optional date range
appointmentRoutes.get("/", authenticatedOnly, groomerOnly, async (c) => {
  const user = c.get("user");
  const startDate = c.req.query("start");
  const endDate = c.req.query("end");

  const [profile] = await database
    .select()
    .from(groomerProfiles)
    .where(eq(groomerProfiles.userId, user.id))
    .limit(1);

  if (!profile) return c.json({ appointments: [] });

  const conditions = [eq(appointments.groomerId, profile.id)];
  if (startDate) conditions.push(gte(appointments.startTime, new Date(startDate)));
  if (endDate) conditions.push(lte(appointments.startTime, new Date(endDate)));

  const result = await database
    .select({
      id: appointments.id,
      startTime: appointments.startTime,
      endTime: appointments.endTime,
      status: appointments.status,
      paymentStatus: appointments.paymentStatus,
      notes: appointments.notes,
      customerId: appointments.customerId,
      petId: appointments.petId,
      serviceId: appointments.serviceId,
      customerName: customers.name,
      customerPhone: customers.phone,
      petName: pets.name,
      serviceName: services.name,
      serviceDuration: services.durationMinutes,
      servicePrice: services.price,
      createdAt: appointments.createdAt,
    })
    .from(appointments)
    .leftJoin(customers, eq(appointments.customerId, customers.id))
    .leftJoin(pets, eq(appointments.petId, pets.id))
    .leftJoin(services, eq(appointments.serviceId, services.id))
    .where(and(...conditions))
    .orderBy(appointments.startTime);

  return c.json({ appointments: result });
});

// Create appointment
appointmentRoutes.post("/", authenticatedOnly, groomerOnly, async (c) => {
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

  await database.insert(appointments).values({
    id,
    customerId: body.customerId,
    petId: body.petId || null,
    groomerId: profile.id,
    serviceId: body.serviceId,
    startTime: new Date(body.startTime),
    endTime: new Date(body.endTime),
    status: body.status || "pending",
    paymentStatus: body.paymentStatus || "unpaid",
    notes: body.notes || null,
    createdAt: now,
  });

  const [appointment] = await database
    .select()
    .from(appointments)
    .where(eq(appointments.id, id))
    .limit(1);

  return c.json({ appointment }, 201);
});

// Update appointment status
appointmentRoutes.put("/:id", authenticatedOnly, groomerOnly, async (c) => {
  const appointmentId = c.req.param("id");
  const user = c.get("user");
  const body = await c.req.json();

  const [profile] = await database
    .select()
    .from(groomerProfiles)
    .where(eq(groomerProfiles.userId, user.id))
    .limit(1);

  if (!profile) return c.json({ error: "No groomer profile" }, 400);

  await database
    .update(appointments)
    .set(body)
    .where(and(eq(appointments.id, appointmentId), eq(appointments.groomerId, profile.id)));

  const [appointment] = await database
    .select()
    .from(appointments)
    .where(eq(appointments.id, appointmentId))
    .limit(1);

  return c.json({ appointment });
});

// Delete appointment
appointmentRoutes.delete("/:id", authenticatedOnly, groomerOnly, async (c) => {
  const appointmentId = c.req.param("id");
  const user = c.get("user");

  const [profile] = await database
    .select()
    .from(groomerProfiles)
    .where(eq(groomerProfiles.userId, user.id))
    .limit(1);

  if (!profile) return c.json({ error: "No groomer profile" }, 400);

  await database
    .delete(appointments)
    .where(and(eq(appointments.id, appointmentId), eq(appointments.groomerId, profile.id)));

  return c.json({ success: true });
});
