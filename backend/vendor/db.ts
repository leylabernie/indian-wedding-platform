import { SQLDatabase } from "encore.dev/storage/sqldb";

export const vendorDB = new SQLDatabase("vendor", {
  migrations: "./migrations",
});
