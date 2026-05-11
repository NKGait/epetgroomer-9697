import { sqliteTable, text, integer, real } from "drizzle-orm/sqlite-core";

// ─── Auth tables (re-export from generated schema) ───
// Will be populated after running better-auth CLI generate

// ─── Users (extended with role + phone) ───
// Better Auth's drizzle adapter expects `user` (singular) as the export name
export const user = sqliteTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: integer("emailVerified", { mode: "boolean" }).notNull().default(false),
  image: text("image"),
  phone: text("phone"),
  role: text("role", { enum: ["groomer", "customer", "admin"] }).notNull().default("customer"),
  createdAt: integer("createdAt", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updatedAt", { mode: "timestamp" }).notNull(),
});

export const session = sqliteTable("session", {
  id: text("id").primaryKey(),
  expiresAt: integer("expiresAt", { mode: "timestamp" }).notNull(),
  token: text("token").notNull().unique(),
  createdAt: integer("createdAt", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updatedAt", { mode: "timestamp" }).notNull(),
  ipAddress: text("ipAddress"),
  userAgent: text("userAgent"),
  userId: text("userId").notNull().references(() => user.id, { onDelete: "cascade" }),
});

export const account = sqliteTable("account", {
  id: text("id").primaryKey(),
  accountId: text("accountId").notNull(),
  providerId: text("providerId").notNull(),
  userId: text("userId").notNull().references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("accessToken"),
  refreshToken: text("refreshToken"),
  idToken: text("idToken"),
  accessTokenExpiresAt: integer("accessTokenExpiresAt", { mode: "timestamp" }),
  refreshTokenExpiresAt: integer("refreshTokenExpiresAt", { mode: "timestamp" }),
  scope: text("scope"),
  password: text("password"),
  createdAt: integer("createdAt", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updatedAt", { mode: "timestamp" }).notNull(),
});

export const verification = sqliteTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: integer("expiresAt", { mode: "timestamp" }).notNull(),
  createdAt: integer("createdAt", { mode: "timestamp" }),
  updatedAt: integer("updatedAt", { mode: "timestamp" }),
});

// ─── Groomer Profiles ───
export const groomerProfiles = sqliteTable("groomer_profiles", {
  id: text("id").primaryKey(),
  userId: text("user_id").references(() => user.id, { onDelete: "cascade" }),
  slug: text("slug").notNull().unique(),
  businessName: text("business_name").notNull(),
  description: text("description"),
  logoUrl: text("logo_url"),
  address: text("address"),
  lat: real("lat"),
  lng: real("lng"),
  city: text("city"),
  photoUrls: text("photo_urls"), // JSON array
  viberOptIn: integer("viber_opt_in", { mode: "boolean" }).notNull().default(false),
  stripeConnected: integer("stripe_connected", { mode: "boolean" }).notNull().default(false),
  featured: integer("featured", { mode: "boolean" }).notNull().default(false),
  isActive: integer("is_active", { mode: "boolean" }).notNull().default(true),
  workingHours: text("working_hours"), // JSON string
  onboardingComplete: integer("onboarding_complete", { mode: "boolean" }).notNull().default(false),
  googleRating: real("google_rating"),
  googleReviewsCount: integer("google_reviews_count"),
  googlePlaceId: text("google_place_id").unique(),
  website: text("website"),
  claimed: integer("claimed", { mode: "boolean" }).notNull().default(true),
  icalSecret: text("ical_secret"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
});

// ─── Services ───
export const services = sqliteTable("services", {
  id: text("id").primaryKey(),
  groomerId: text("groomer_id").notNull().references(() => groomerProfiles.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  description: text("description"),
  durationMinutes: integer("duration_minutes").notNull(),
  bufferTimeMinutes: integer("buffer_time_minutes").notNull().default(0),
  price: integer("price").notNull(), // cents
  petSizeCategory: text("pet_size_category", { enum: ["small", "medium", "large", "all"] }).notNull().default("all"),
  isActive: integer("is_active", { mode: "boolean" }).notNull().default(true),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});

// ─── Customers (Groomer's CRM) ───
export const customers = sqliteTable("customers", {
  id: text("id").primaryKey(),
  groomerId: text("groomer_id").notNull().references(() => groomerProfiles.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  phone: text("phone"),
  email: text("email"),
  notes: text("notes"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});

// ─── Pets ───
export const pets = sqliteTable("pets", {
  id: text("id").primaryKey(),
  customerId: text("customer_id").notNull().references(() => customers.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  breed: text("breed"),
  weight: real("weight"),
  age: integer("age"),
  behaviorNotes: text("behavior_notes"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});

// ─── Appointments ───
export const appointments = sqliteTable("appointments", {
  id: text("id").primaryKey(),
  customerId: text("customer_id").notNull().references(() => customers.id),
  petId: text("pet_id").references(() => pets.id),
  groomerId: text("groomer_id").notNull().references(() => groomerProfiles.id, { onDelete: "cascade" }),
  serviceId: text("service_id").notNull().references(() => services.id),
  startTime: integer("start_time", { mode: "timestamp" }).notNull(),
  endTime: integer("end_time", { mode: "timestamp" }).notNull(),
  status: text("status", { enum: ["pending", "confirmed", "completed", "no_show", "cancelled"] }).notNull().default("pending"),
  paymentStatus: text("payment_status", { enum: ["unpaid", "paid"] }).notNull().default("unpaid"),
  bookedBy: text("booked_by", { enum: ["groomer", "guest"] }).notNull().default("groomer"),
  notes: text("notes"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});

// ─── Guest Bookings (B2C no-auth bookings) ───
export const guestBookings = sqliteTable("guest_bookings", {
  id: text("id").primaryKey(),
  groomerId: text("groomer_id").notNull().references(() => groomerProfiles.id, { onDelete: "cascade" }),
  serviceId: text("service_id").notNull().references(() => services.id),
  petName: text("pet_name").notNull(),
  petBreed: text("pet_breed"),
  petSize: text("pet_size", { enum: ["small", "medium", "large"] }).notNull().default("medium"),
  ownerName: text("owner_name").notNull(),
  ownerPhone: text("owner_phone").notNull(),
  ownerEmail: text("owner_email"),
  startTime: integer("start_time", { mode: "timestamp" }).notNull(),
  endTime: integer("end_time", { mode: "timestamp" }).notNull(),
  status: text("status", { enum: ["pending", "confirmed", "completed", "no_show", "cancelled"] }).notNull().default("pending"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});

// ─── Reviews (Phase 2 — schema ready) ───
export const reviews = sqliteTable("reviews", {
  id: text("id").primaryKey(),
  appointmentId: text("appointment_id").notNull().references(() => appointments.id, { onDelete: "cascade" }).unique(),
  rating: integer("rating").notNull(), // 1-5
  comment: text("comment"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});
