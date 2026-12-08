CREATE TYPE "public"."study_status" AS ENUM('DRAFT', 'OPEN', 'CLOSED');--> statement-breakpoint
CREATE TABLE "researchers" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(120) NOT NULL,
	"email" varchar(254) NOT NULL,
	"password_hash" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "researchers_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "responses" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"study_id" uuid NOT NULL,
	"code" varchar(16) NOT NULL,
	"submission_id" uuid NOT NULL,
	"answers" smallint[] NOT NULL,
	"score" numeric(4, 1) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "responses_answers_length_ck" CHECK (cardinality("responses"."answers") = 10),
	CONSTRAINT "responses_answers_range_ck" CHECK (array_position("responses"."answers", NULL) IS NULL AND 1 <= ALL("responses"."answers") AND 5 >= ALL("responses"."answers")),
	CONSTRAINT "responses_score_range_ck" CHECK ("responses"."score" >= 0 AND "responses"."score" <= 100)
);
--> statement-breakpoint
CREATE TABLE "sessions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"researcher_id" uuid NOT NULL,
	"token_hash" varchar(64) NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "sessions_token_hash_unique" UNIQUE("token_hash")
);
--> statement-breakpoint
CREATE TABLE "studies" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"researcher_id" uuid NOT NULL,
	"title" varchar(160) NOT NULL,
	"system_name" varchar(160) NOT NULL,
	"description" text NOT NULL,
	"status" "study_status" DEFAULT 'DRAFT' NOT NULL,
	"public_slug" varchar(32),
	"published_at" timestamp with time zone,
	"closed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "studies_public_slug_unique" UNIQUE("public_slug")
);
--> statement-breakpoint
ALTER TABLE "responses" ADD CONSTRAINT "responses_study_id_studies_id_fk" FOREIGN KEY ("study_id") REFERENCES "public"."studies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_researcher_id_researchers_id_fk" FOREIGN KEY ("researcher_id") REFERENCES "public"."researchers"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "studies" ADD CONSTRAINT "studies_researcher_id_researchers_id_fk" FOREIGN KEY ("researcher_id") REFERENCES "public"."researchers"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "responses_study_submission_uq" ON "responses" USING btree ("study_id","submission_id");--> statement-breakpoint
CREATE UNIQUE INDEX "responses_study_code_uq" ON "responses" USING btree ("study_id","code");--> statement-breakpoint
CREATE INDEX "sessions_researcher_id_idx" ON "sessions" USING btree ("researcher_id");--> statement-breakpoint
CREATE INDEX "studies_researcher_id_idx" ON "studies" USING btree ("researcher_id");