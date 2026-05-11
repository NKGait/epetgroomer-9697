import { Hono } from "hono";
import { eq, and, gte, lte, count, sql } from "drizzle-orm";
import { database } from "../database";
import { appointments, groomerProfiles, services } from "../database/schema";
import { authenticatedOnly, groomerOnly } from "../middleware/authentication";

export const dashboardRoutes = new Hono();

// Get dashboard stats
dashboardRoutes.get("/stats", authenticatedOnly, groomerOnly, async (c) => {
  const user = c.get("user");

  const [profile] = await database
    .select()
    .from(groomerProfiles)
    .where(eq(groomerProfiles.userId, user.id))
    .limit(1);

  if (!profile) return c.json({ stats: null });

  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

  // Monthly appointments
  const monthlyAppointments = await database
    .select({
      total: count(),
    })
    .from(appointments)
    .where(
      and(
        eq(appointments.groomerId, profile.id),
        gte(appointments.startTime, startOfMonth),
        lte(appointments.startTime, endOfMonth)
      )
    );

  // Completed this month (revenue calc)
  const completedAppointments = await database
    .select({
      total: count(),
      revenue: sql<number>`COALESCE(SUM(${services.price}), 0)`,
    })
    .from(appointments)
    .leftJoin(services, eq(appointments.serviceId, services.id))
    .where(
      and(
        eq(appointments.groomerId, profile.id),
        eq(appointments.status, "completed"),
        gte(appointments.startTime, startOfMonth),
        lte(appointments.startTime, endOfMonth)
      )
    );

  // No-shows this month
  const noShows = await database
    .select({ total: count() })
    .from(appointments)
    .where(
      and(
        eq(appointments.groomerId, profile.id),
        eq(appointments.status, "no_show"),
        gte(appointments.startTime, startOfMonth),
        lte(appointments.startTime, endOfMonth)
      )
    );

  // Today's appointments
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const endOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59);

  const todayCount = await database
    .select({ total: count() })
    .from(appointments)
    .where(
      and(
        eq(appointments.groomerId, profile.id),
        gte(appointments.startTime, startOfDay),
        lte(appointments.startTime, endOfDay)
      )
    );

  const totalMonthly = monthlyAppointments[0]?.total || 0;
  const noShowCount = noShows[0]?.total || 0;

  return c.json({
    stats: {
      monthlyRevenue: completedAppointments[0]?.revenue || 0,
      monthlyBookings: totalMonthly,
      completedBookings: completedAppointments[0]?.total || 0,
      noShowRate: totalMonthly > 0 ? Math.round((noShowCount / totalMonthly) * 100) : 0,
      todayAppointments: todayCount[0]?.total || 0,
    },
  });
});

// Monthly revenue for last 6 months
dashboardRoutes.get("/revenue-chart", authenticatedOnly, groomerOnly, async (c) => {
  const user = c.get("user");

  const [profile] = await database
    .select()
    .from(groomerProfiles)
    .where(eq(groomerProfiles.userId, user.id))
    .limit(1);

  if (!profile) return c.json({ data: [] });

  const now = new Date();
  const months = [];

  for (let i = 5; i >= 0; i--) {
    const start = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 0, 23, 59, 59);

    const result = await database
      .select({
        revenue: sql<number>`COALESCE(SUM(${services.price}), 0)`,
        bookings: count(),
      })
      .from(appointments)
      .leftJoin(services, eq(appointments.serviceId, services.id))
      .where(
        and(
          eq(appointments.groomerId, profile.id),
          eq(appointments.status, "completed"),
          gte(appointments.startTime, start),
          lte(appointments.startTime, end)
        )
      );

    months.push({
      month: start.toLocaleDateString("en", { month: "short" }),
      revenue: result[0]?.revenue || 0,
      bookings: result[0]?.bookings || 0,
    });
  }

  return c.json({ data: months });
});
