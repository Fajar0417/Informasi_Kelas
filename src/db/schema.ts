import { boolean, integer, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";

export const announcements = pgTable("announcements", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  body: text("body").notNull(),
  important: boolean("important").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const members = pgTable("members", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  nim: text("nim").notNull(),
  role: text("role"), // isi untuk pengurus, kosongkan untuk anggota biasa
    photo: text("photo"),
  instagram: text("instagram"),
  bio: text("bio"),
  address: text("address"),
    birthDate: text("birth_date"),
  passwordHash: text("password_hash"),
});

export const schedule = pgTable("schedule", {
  id: serial("id").primaryKey(),
  day: text("day").notNull(),
  time: text("time").notNull(),
  course: text("course").notNull(),
  lecturer: text("lecturer").notNull(),
  room: text("room").notNull(),
});

export const tasks = pgTable("tasks", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  course: text("course").notNull(),
  due: text("due").notNull(),
});

export const kas = pgTable("kas", {
  id: serial("id").primaryKey(),
  note: text("note").notNull(),
  amount: integer("amount").notNull(), // positif = pemasukan, negatif = pengeluaran
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const memberPhotos = pgTable("member_photos", {
  memberId: integer("member_id").primaryKey(),
  data: text("data").notNull(),
  mime: text("mime").notNull(),
});
