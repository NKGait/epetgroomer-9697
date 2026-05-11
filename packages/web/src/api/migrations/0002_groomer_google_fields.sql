-- Recreate groomer_profiles with user_id nullable + new Google/iCal columns
PRAGMA foreign_keys = OFF;

CREATE TABLE groomer_profiles_new (
  id TEXT PRIMARY KEY,
  user_id TEXT REFERENCES user(id) ON DELETE CASCADE,
  slug TEXT NOT NULL UNIQUE,
  business_name TEXT NOT NULL,
  description TEXT,
  logo_url TEXT,
  address TEXT,
  lat REAL,
  lng REAL,
  city TEXT,
  photo_urls TEXT,
  viber_opt_in INTEGER NOT NULL DEFAULT false,
  stripe_connected INTEGER NOT NULL DEFAULT false,
  featured INTEGER NOT NULL DEFAULT false,
  is_active INTEGER NOT NULL DEFAULT true,
  working_hours TEXT,
  onboarding_complete INTEGER NOT NULL DEFAULT false,
  google_rating REAL,
  google_reviews_count INTEGER,
  google_place_id TEXT UNIQUE,
  website TEXT,
  claimed INTEGER NOT NULL DEFAULT 1,
  ical_secret TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

INSERT INTO groomer_profiles_new (
  id, user_id, slug, business_name, description, logo_url,
  address, lat, lng, city, photo_urls, viber_opt_in, stripe_connected,
  featured, is_active, working_hours, onboarding_complete,
  created_at, updated_at
)
SELECT
  id, user_id, slug, business_name, description, logo_url,
  address, lat, lng, city, photo_urls, viber_opt_in, stripe_connected,
  featured, is_active, working_hours, onboarding_complete,
  created_at, updated_at
FROM groomer_profiles;

DROP TABLE groomer_profiles;
ALTER TABLE groomer_profiles_new RENAME TO groomer_profiles;

PRAGMA foreign_keys = ON;
