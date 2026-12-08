CREATE TABLE "game_settings" (
	"module" "game_module" PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"description" text NOT NULL,
	"published" boolean DEFAULT true NOT NULL
);
