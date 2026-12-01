// Ажиллуулах: npm run db:init
// (.env.local-г Node-ийн --env-file сонголтоор уншина)
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL тохируулаагүй байна. .env.local файлаа шалгана уу.");
  process.exit(1);
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const schemaPath = path.join(__dirname, "..", "database", "schema.sql");

const client = new pg.Client({ connectionString: url });

try {
  const sql = await readFile(schemaPath, "utf8");
  await client.connect();
  await client.query(sql);
  console.log("OK: users хүснэгт бэлэн боллоо.");
} catch (error) {
  console.error("Database init амжилтгүй:", error.message);
  process.exitCode = 1;
} finally {
  await client.end().catch(() => {});
}
