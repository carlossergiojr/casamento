CREATE TABLE "fotos_presentes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"presente_id" text NOT NULL,
	"tipo" text NOT NULL,
	"dados" "bytea" NOT NULL,
	"criado_em" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "presentes" (
	"id" text PRIMARY KEY NOT NULL,
	"nome" text NOT NULL,
	"categoria" text NOT NULL,
	"valor" integer NOT NULL,
	"cota" integer,
	"foto" text,
	"foto_id" uuid,
	"na_lista" boolean DEFAULT true NOT NULL,
	"ordem" integer NOT NULL,
	"destaque" integer,
	"criado_em" timestamp with time zone DEFAULT now() NOT NULL,
	"atualizado_em" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "fotos_presentes" ADD CONSTRAINT "fotos_presentes_presente_id_presentes_id_fk" FOREIGN KEY ("presente_id") REFERENCES "public"."presentes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "presentes_categoria_idx" ON "presentes" USING btree ("categoria","ordem");