import { relations } from "drizzle-orm";
import {
  boolean,
  index,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { GAME_MODULE_IDS, RETIRED_MODULE_IDS } from "../lib/game-types";

export const planTypeEnum = pgEnum("plan_type", [
  "lifetime_49k",
  "monthly_40k",
]);

export const entitlementStatusEnum = pgEnum("entitlement_status", [
  "active",
  "pending",
  "expired",
]);

// Postgres cannot drop an enum value, and old results of retired worlds are kept.
export const gameModuleEnum = pgEnum("game_module", [...GAME_MODULE_IDS, ...RETIRED_MODULE_IDS]);

export const gameSettings = pgTable("game_settings", {
  module: gameModuleEnum("module").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  published: boolean("published").notNull().default(true),
});

export const paymentOrderStatusEnum = pgEnum("payment_order_status", [
  "pending",
  "paid",
  "failed",
  "expired",
]);

// Better Auth core tables (parent accounts)

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").default(false).notNull(),
  image: text("image"),
  childDataConsentAt: timestamp("child_data_consent_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
});

export const session = pgTable(
  "session",
  {
    id: text("id").primaryKey(),
    expiresAt: timestamp("expires_at").notNull(),
    token: text("token").notNull().unique(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
  },
  (table) => [index("session_user_id_idx").on(table.userId)]
);

export const account = pgTable(
  "account",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at"),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
    scope: text("scope"),
    password: text("password"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [index("account_user_id_idx").on(table.userId)]
);

export const verification = pgTable(
  "verification",
  {
    id: text("id").primaryKey(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: timestamp("expires_at").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [index("verification_identifier_idx").on(table.identifier)]
);

// Petualangan Logika domain tables

export const parentPurchasePins = pgTable("parent_purchase_pins", {
  userId: text("user_id").primaryKey().references(() => user.id, { onDelete: "cascade" }),
  pinHash: text("pin_hash").notNull(),
  attempts: integer("attempts").notNull().default(0),
  lockedUntil: timestamp("locked_until"),
});

export const childProfiles = pgTable(
  "child_profiles",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    parentUserId: text("parent_user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    nickname: text("nickname").notNull(),
    avatarId: text("avatar_id").notNull().default("owl"),
    age: integer("age").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [index("child_profiles_parent_user_id_idx").on(table.parentUserId)]
);

export const entitlements = pgTable(
  "entitlements",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    planType: planTypeEnum("plan_type").notNull(),
    status: entitlementStatusEnum("status").notNull().default("pending"),
    paymentProviderRef: text("payment_provider_ref"),
    validUntil: timestamp("valid_until"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("entitlements_user_id_idx").on(table.userId),
    uniqueIndex("entitlements_provider_ref_uidx").on(table.paymentProviderRef),
  ]
);

export const paymentOrders = pgTable(
  "payment_orders",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    externalOrderId: text("external_order_id").notNull().unique(),
    paycoreOrderId: text("paycore_order_id").unique(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    planType: planTypeEnum("plan_type").notNull(),
    amount: integer("amount").notNull(),
    currency: text("currency").notNull().default("IDR"),
    paymentMethod: text("payment_method"),
    status: paymentOrderStatusEnum("status").notNull().default("pending"),
    checkoutUrl: text("checkout_url"),
    metaUserAgent: text("meta_user_agent"),
    metaPurchaseSentAt: timestamp("meta_purchase_sent_at"),
    expiresAt: timestamp("expires_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [index("payment_orders_user_id_idx").on(table.userId)]
);

export const processedPaymentEvents = pgTable("processed_payment_events", {
  eventId: text("event_id").primaryKey(),
  eventType: text("event_type").notNull(),
  orderId: text("order_id").notNull().unique(),
  processedAt: timestamp("processed_payment_at").defaultNow().notNull(),
});

export const levelProgress = pgTable(
  "level_progress",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    childProfileId: text("child_profile_id")
      .notNull()
      .references(() => childProfiles.id, { onDelete: "cascade" }),
    module: gameModuleEnum("module").notNull(),
    levelNumber: integer("level_number").notNull(),
    stars: integer("stars").notNull().default(0),
    attempts: integer("attempts").notNull().default(0),
    completedAt: timestamp("completed_at"),
  },
  (table) => [
    uniqueIndex("level_progress_child_module_level_uidx").on(
      table.childProfileId,
      table.module,
      table.levelNumber
    ),
  ]
);

// Relations

export const userRelations = relations(user, ({ many }) => ({
  sessions: many(session),
  accounts: many(account),
  childProfiles: many(childProfiles),
  entitlements: many(entitlements),
  paymentOrders: many(paymentOrders),
}));

export const sessionRelations = relations(session, ({ one }) => ({
  user: one(user, {
    fields: [session.userId],
    references: [user.id],
  }),
}));

export const accountRelations = relations(account, ({ one }) => ({
  user: one(user, {
    fields: [account.userId],
    references: [user.id],
  }),
}));

export const childProfilesRelations = relations(
  childProfiles,
  ({ one, many }) => ({
    parentUser: one(user, {
      fields: [childProfiles.parentUserId],
      references: [user.id],
    }),
    levelProgress: many(levelProgress),
  })
);

export const entitlementsRelations = relations(entitlements, ({ one }) => ({
  user: one(user, {
    fields: [entitlements.userId],
    references: [user.id],
  }),
}));

export const paymentOrdersRelations = relations(paymentOrders, ({ one }) => ({
  user: one(user, {
    fields: [paymentOrders.userId],
    references: [user.id],
  }),
}));

export const levelProgressRelations = relations(levelProgress, ({ one }) => ({
  childProfile: one(childProfiles, {
    fields: [levelProgress.childProfileId],
    references: [childProfiles.id],
  }),
}));
