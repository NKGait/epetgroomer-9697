CREATE TABLE `guest_bookings` (
	`id` text PRIMARY KEY NOT NULL,
	`groomer_id` text NOT NULL,
	`service_id` text NOT NULL,
	`pet_name` text NOT NULL,
	`pet_breed` text,
	`pet_size` text DEFAULT 'medium' NOT NULL,
	`owner_name` text NOT NULL,
	`owner_phone` text NOT NULL,
	`owner_email` text,
	`start_time` integer NOT NULL,
	`end_time` integer NOT NULL,
	`status` text DEFAULT 'pending' NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`groomer_id`) REFERENCES `groomer_profiles`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`service_id`) REFERENCES `services`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
ALTER TABLE `appointments` ADD `booked_by` text DEFAULT 'groomer' NOT NULL;--> statement-breakpoint
ALTER TABLE `groomer_profiles` ADD `city` text;--> statement-breakpoint
ALTER TABLE `groomer_profiles` ADD `photo_urls` text;--> statement-breakpoint
ALTER TABLE `groomer_profiles` ADD `viber_opt_in` integer DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `groomer_profiles` ADD `stripe_connected` integer DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `groomer_profiles` ADD `featured` integer DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `services` ADD `buffer_time_minutes` integer DEFAULT 0 NOT NULL;