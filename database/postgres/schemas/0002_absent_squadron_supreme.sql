ALTER TABLE "athlete_attendance" DROP CONSTRAINT "athlete_attendance_athlete_id_year_month_unique";--> statement-breakpoint
ALTER TABLE "athlete_attendance" ADD COLUMN "group" varchar;--> statement-breakpoint
ALTER TABLE "athlete_attendance" ADD CONSTRAINT "athlete_attendance_athlete_id_year_month_group_unique" UNIQUE("athlete_id","year","month","group");