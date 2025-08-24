CREATE TABLE IF NOT EXISTS "user_roles" (
	"id" integer PRIMARY KEY NOT NULL,
	"role" varchar(55),
	CONSTRAINT "user_roles_id_unique" UNIQUE("id")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "user_auth" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"username" varchar(55) NOT NULL,
	"profile_id" uuid,
	"password" varchar(255) NOT NULL,
	"updated_at" timestamp DEFAULT now(),
	"is_deleted" boolean DEFAULT false,
	"is_first_login" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now(),
	CONSTRAINT "user_auth_id_unique" UNIQUE("id"),
	CONSTRAINT "user_auth_profile_id_username_unique" UNIQUE("profile_id","username")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "user_role_mapping" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid,
	"role_id" integer,
	CONSTRAINT "user_role_mapping_id_unique" UNIQUE("id"),
	CONSTRAINT "user_role_mapping_user_id_role_id_unique" UNIQUE("user_id","role_id")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "academy_climbing_attendance" (
	"id" serial PRIMARY KEY NOT NULL,
	"athlete_id" uuid,
	"attended_sessions" integer,
	"month" integer,
	"year" integer,
	CONSTRAINT "academy_climbing_attendance_athlete_id_year_month_unique" UNIQUE("athlete_id","year","month")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "athlete_attendance" (
	"id" serial PRIMARY KEY NOT NULL,
	"athlete_id" uuid,
	"attendance" integer,
	"ifsc_category" varchar,
	"national_category" varchar,
	"month" integer,
	"year" integer,
	CONSTRAINT "athlete_attendance_athlete_id_year_month_unique" UNIQUE("athlete_id","year","month")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "athlete_centre" (
	"id" serial PRIMARY KEY NOT NULL,
	"centre" varchar(255),
	CONSTRAINT "athlete_centre_centre_unique" UNIQUE("centre")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "athletes_personal_info" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"sl_no" varchar,
	"athlete_name" varchar,
	"profile_img" text DEFAULT '',
	"gender" "gender" DEFAULT 'other',
	"date_of_birth" date,
	"centre" integer,
	"group" varchar,
	"coach" jsonb,
	"father_name" varchar(200),
	"mother_name" varchar(200),
	"blood_group" varchar(200),
	"mr_nos" varchar(200),
	"school_name" varchar(255),
	"class" varchar(200),
	"hostel_room_no" varchar(200),
	"aadhar_no" varchar,
	"date_of_birth_certificate" varchar(200),
	"passport_no" varchar(200),
	"date_of_issue" varchar,
	"valid_till" varchar,
	"emergency_contact_no" jsonb,
	CONSTRAINT "athletes_personal_info_sl_no_unique" UNIQUE("sl_no")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "blood_report" (
	"id" serial PRIMARY KEY NOT NULL,
	"athlete_id" uuid,
	"comments" varchar
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "body_composition" (
	"id" serial PRIMARY KEY NOT NULL,
	"athlete_id" uuid,
	"bmi" numeric(4, 2),
	"supplementation" varchar
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "categories" (
	"id" serial PRIMARY KEY NOT NULL,
	"category" varchar(255),
	"type" varchar(255),
	"age" integer,
	"group" varchar(255)
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "centre_schedule" (
	"id" serial PRIMARY KEY NOT NULL,
	"centre_id" integer DEFAULT 0,
	"duration" varchar(150),
	"day" varchar(100),
	"duration_schedule" varchar(100)
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "coach" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"profile_img" text DEFAULT '',
	"coach_name" varchar(255),
	CONSTRAINT "coach_coach_name_unique" UNIQUE("coach_name")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "food_schedule" (
	"id" serial PRIMARY KEY NOT NULL,
	"day" varchar DEFAULT '',
	"duration" varchar DEFAULT '',
	"diet" varchar DEFAULT '',
	CONSTRAINT "food_schedule_day_duration_diet_unique" UNIQUE("day","duration","diet")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "injury_report" (
	"id" serial PRIMARY KEY NOT NULL,
	"athlete_id" uuid,
	"last_update" varchar
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "massage_attendance" (
	"id" serial PRIMARY KEY NOT NULL,
	"athlete_id" uuid,
	"attended_sessions" integer,
	"total_sessions" integer,
	"month" integer,
	"year" integer,
	CONSTRAINT "massage_attendance_athlete_id_year_month_unique" UNIQUE("athlete_id","year","month")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "league_details" (
	"id" serial PRIMARY KEY NOT NULL,
	"athlete_id" uuid,
	"ifsc_category" varchar,
	"national_category" varchar,
	"league_name" varchar,
	"league_year" integer,
	"gold" integer,
	"silver" integer,
	"bronze" integer,
	CONSTRAINT "league_details_athlete_id_league_year_league_name_unique" UNIQUE("athlete_id","league_year","league_name")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "monthly_competition" (
	"id" serial PRIMARY KEY NOT NULL,
	"athlete_id" uuid,
	"group" varchar,
	"centre" integer,
	"ifsc_category" varchar,
	"national_category" varchar,
	"coach" jsonb,
	"month" integer,
	"year" integer,
	"bouldering" varchar,
	"lead_time" varchar,
	"lead_hold" numeric(4, 2),
	"speed_time" varchar,
	CONSTRAINT "monthly_competition_athlete_id_year_month_unique" UNIQUE("athlete_id","year","month")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "physio_attendance" (
	"id" serial PRIMARY KEY NOT NULL,
	"athlete_id" uuid,
	"attended_sessions" integer,
	"total_sessions" integer,
	"month" integer,
	"year" integer,
	CONSTRAINT "physio_attendance_athlete_id_year_month_unique" UNIQUE("athlete_id","year","month")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "s_and_c_attendance" (
	"id" serial PRIMARY KEY NOT NULL,
	"athlete_id" uuid,
	"attended_sessions" integer,
	"total_sessions" integer,
	"month" integer,
	"year" integer,
	CONSTRAINT "s_and_c_attendance_athlete_id_year_month_unique" UNIQUE("athlete_id","year","month")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "upload_excel" (
	"id" serial PRIMARY KEY NOT NULL,
	"file_url" varchar DEFAULT '',
	"file_name" varchar DEFAULT '',
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "weekly_competition" (
	"id" serial PRIMARY KEY NOT NULL,
	"athlete_id" uuid,
	"ifsc_category" varchar,
	"national_category" varchar,
	"group" varchar,
	"centre" integer,
	"coach" jsonb,
	"competition_date" date,
	"point" numeric(10, 2),
	CONSTRAINT "weekly_competition_athlete_id_competition_date_unique" UNIQUE("athlete_id","competition_date")
);
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "user_role_mapping" ADD CONSTRAINT "user_role_mapping_user_id_user_auth_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user_auth"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "user_role_mapping" ADD CONSTRAINT "user_role_mapping_role_id_user_roles_id_fk" FOREIGN KEY ("role_id") REFERENCES "public"."user_roles"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
