import { Hono } from "hono";
import { cors } from "hono/cors";
import { createAuth } from "./auth";
import { authMiddleware } from "./middleware/authentication";
import { groomerRoutes } from "./routes/groomers";
import { serviceRoutes } from "./routes/services";
import { customerRoutes } from "./routes/customers";
import { petRoutes } from "./routes/pets";
import { appointmentRoutes } from "./routes/appointments";
import { dashboardRoutes } from "./routes/dashboard";
import { publicRoutes } from "./routes/public";
import { adminRoutes } from "./routes/admin";
import { icalRoutes } from "./routes/ical";

const app = new Hono().basePath("api");

app.use(cors({ origin: "*" }));

// Better Auth handler
app.on(["POST", "GET"], "/auth/**", (c) => {
  const url = new URL(c.req.url);
  const baseURL = `${url.protocol}//${url.host}`;
  const auth = createAuth(baseURL);
  return auth.handler(c.req.raw);
});

// Public routes — NO auth required (must be before auth middleware)
app.route("/public", publicRoutes);
app.route("/cal", icalRoutes);

app.get("/ping", (c) => c.json({ message: `Pong! ${Date.now()}` }));

// Apply auth middleware to all routes below
app.use("/*", authMiddleware);

// Mount route groups (all require auth)
app.route("/groomers", groomerRoutes);
app.route("/services", serviceRoutes);
app.route("/customers", customerRoutes);
app.route("/pets", petRoutes);
app.route("/appointments", appointmentRoutes);
app.route("/dashboard", dashboardRoutes);
app.route("/admin", adminRoutes);

export default app;
export type AppType = typeof app;
