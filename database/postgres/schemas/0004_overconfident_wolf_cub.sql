ALTER TABLE "athlete_attendance" DROP CONSTRAINT "athlete_attendance_athlete_id_year_month_unique";--> statement-breakpoint
ALTER TABLE "monthly_competition" DROP CONSTRAINT "monthly_competition_athlete_id_year_month_unique";--> statement-breakpoint
ALTER TABLE "weekly_competition" DROP CONSTRAINT "weekly_competition_athlete_id_competition_date_unique";--> statement-breakpoint
ALTER TABLE "athlete_attendance" ADD COLUMN "group" varchar;--> statement-breakpoint
ALTER TABLE "athlete_attendance" ADD CONSTRAINT "athlete_attendance_athlete_id_year_month_group_unique" UNIQUE("athlete_id","year","month","group");--> statement-breakpoint
ALTER TABLE "monthly_competition" ADD CONSTRAINT "monthly_competition_athlete_id_year_month_group_unique" UNIQUE("athlete_id","year","month","group");--> statement-breakpoint
ALTER TABLE "weekly_competition" ADD CONSTRAINT "weekly_competition_athlete_id_competition_date_group_unique" UNIQUE("athlete_id","competition_date","group");