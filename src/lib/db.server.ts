import postgres from "postgres";

// One lazily-created pool per server process.
const holder = globalThis as unknown as { __hospitalSql?: postgres.Sql };

export function getSql(): postgres.Sql {
  if (!holder.__hospitalSql) {
    const url = process.env["DATABASE_URL"];
    if (!url) throw new Error("DATABASE_URL is not configured");
    holder.__hospitalSql = postgres(url, { max: 5, idle_timeout: 20, onnotice: () => {} });
  }
  return holder.__hospitalSql;
}
