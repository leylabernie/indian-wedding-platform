import { SQLDatabase } from "encore.dev/storage/sqldb";

export const planningDB = new SQLDatabase("planning", {
  migrations: "./migrations",
});
