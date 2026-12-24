import { getSql } from "./db.server";
import { getStaffFromRequest, type StaffRole, type StaffSession } from "./session.server";

// Server-side query engine behind the staff dashboard. Validates every table and
// column against the live schema, enforces role permissions, and returns rows in
// the same shape the dashboard already expected from its previous data client.

export type AdminQueryRequest = {
  table?: unknown;
  op?: unknown;
  columns?: unknown;
  filters?: unknown;
  orders?: unknown;
  limit?: unknown;
  offset?: unknown;
  count?: unknown;
  head?: unknown;
  single?: unknown;
  payload?: unknown;
  onConflict?: unknown;
};

export type AdminQueryResult = {
  status: number;
  body: { data: unknown; error: { code?: string; message: string } | null; count?: number | null };
};

const CONTENT_TABLES = new Set([
  "site_settings",
  "departments",
  "doctors",
  "articles",
  "checkup_packages",
  "announcements",
  "stats",
  "testimonials",
]);
const OTHER_TABLES = new Set(["appointment_requests", "staff_users", "media_files"]);
const ALL_TABLES = new Set([...CONTENT_TABLES, ...OTHER_TABLES]);

type ColumnInfo = { type: string };
const columnCache = new Map<string, Map<string, ColumnInfo>>();

async function columnsOf(table: string): Promise<Map<string, ColumnInfo>> {
  const cached = columnCache.get(table);
  if (cached) return cached;
  const rows = await getSql()`
    select column_name, data_type
    from information_schema.columns
    where table_schema = 'public' and table_name = ${table}
  `;
  const map = new Map<string, ColumnInfo>();
  for (const row of rows as unknown as { column_name: string; data_type: string }[]) {
    map.set(row.column_name, { type: row.data_type });
  }
  columnCache.set(table, map);
  return map;
}

function deny(message: string): AdminQueryResult {
  return { status: 403, body: { data: null, error: { message } } };
}

function fail(message: string, code?: string, status = 400): AdminQueryResult {
  const error: { code?: string; message: string } = { message };
  if (code !== undefined) error.code = code;
  return { status, body: { data: null, error } };
}

function assertAllowed(session: StaffSession, table: string, op: string): AdminQueryResult | null {
  const role: StaffRole = session.role;
  const isEditor = role === "admin" || role === "editor";
  const isFrontDesk = role === "admin" || role === "front_desk";

  if (table === "staff_users") {
    return role === "admin" ? null : deny("Only administrators can manage staff.");
  }
  if (table === "appointment_requests") {
    if (op === "select" || op === "update") {
      return isFrontDesk ? null : deny("You do not have access to appointment requests.");
    }
    if (op === "delete") {
      return role === "admin" ? null : deny("Only administrators can delete appointment requests.");
    }
    return deny("Appointment requests can only be created from the public website.");
  }
  if (table === "media_files") {
    return isEditor ? null : deny("You do not have permission to manage media.");
  }
  if (CONTENT_TABLES.has(table)) {
    if (!isEditor) return deny("You do not have permission to change website content.");
    if (table === "site_settings" && (op === "insert" || op === "delete")) {
      return deny("Hospital settings are a single fixed record.");
    }
    return null;
  }
  return fail("Unknown table.", undefined, 400);
}

type Filter = { column: string; value: unknown };
type Order = { column: string; ascending: boolean };

function parseFilters(value: unknown): Filter[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter(
      (f): f is Filter =>
        Boolean(f) && typeof f === "object" && typeof (f as Filter).column === "string",
    )
    .map((f) => ({ column: f.column, value: f.value }));
}

function parseOrders(value: unknown): Order[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter(
      (o): o is Order =>
        Boolean(o) && typeof o === "object" && typeof (o as Order).column === "string",
    )
    .map((o) => ({ column: o.column, ascending: o.ascending !== false }));
}

function serializeRow(row: Record<string, unknown>, columns: Map<string, ColumnInfo>) {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(row)) {
    if (value instanceof Date) {
      const type = columns.get(key)?.type ?? "";
      out[key] = type === "date" ? value.toISOString().slice(0, 10) : value.toISOString();
    } else {
      out[key] = value;
    }
  }
  return out;
}

export async function runAdminQuery(
  request: Request,
  input: AdminQueryRequest,
): Promise<AdminQueryResult> {
  const session = await getStaffFromRequest(request);
  if (!session) {
    return {
      status: 401,
      body: { data: null, error: { message: "Unauthorized" } },
    };
  }

  const table = typeof input.table === "string" ? input.table : "";
  const op = typeof input.op === "string" ? input.op : "select";
  if (!ALL_TABLES.has(table)) return fail("Unknown table.");
  if (!["select", "insert", "update", "upsert", "delete"].includes(op))
    return fail("Unknown operation.");

  const denied = assertAllowed(session, table, op);
  if (denied) return denied;

  const columns = await columnsOf(table);
  if (columns.size === 0) return fail("Unknown table.");

  const filters = parseFilters(input.filters);
  const orders = parseOrders(input.orders);
  for (const f of filters) {
    if (!columns.has(f.column)) return fail(`Unknown column: ${f.column}`);
  }
  for (const o of orders) {
    if (!columns.has(o.column)) return fail(`Unknown column: ${o.column}`);
  }

  const sql = getSql();
  const params: unknown[] = [];
  const where = filters.map((f) => {
    if (f.value === null) return `"${f.column}" is null`;
    params.push(f.value);
    return `"${f.column}" = $${params.length}`;
  });
  const whereSql = where.length > 0 ? `where ${where.join(" and ")}` : "";

  const limitRaw =
    typeof input.limit === "number" && Number.isFinite(input.limit)
      ? Math.trunc(input.limit)
      : null;
  const offsetRaw =
    typeof input.offset === "number" && Number.isFinite(input.offset)
      ? Math.trunc(input.offset)
      : null;

  try {
    if (op === "select") {
      const selected =
        typeof input.columns === "string" && input.columns.trim() !== "" ? input.columns : "*";
      let selectSql: string;
      if (selected.trim() === "*") {
        selectSql = "*";
      } else {
        const names = selected
          .split(",")
          .map((c) => c.trim())
          .filter(Boolean);
        for (const name of names) {
          if (!columns.has(name)) return fail(`Unknown column: ${name}`);
        }
        selectSql = names.map((n) => `"${n}"`).join(", ");
      }

      let count: number | null = null;
      if (input.count === true) {
        const countParams = [...params];
        const countRows = await sql.unsafe(
          `select count(*)::int as count from "${table}" ${whereSql}`,
          countParams as never[],
        );
        count = (countRows[0] as unknown as { count: number }).count;
      }

      if (input.head === true) {
        return { status: 200, body: { data: null, error: null, count } };
      }

      const orderSql =
        orders.length > 0
          ? `order by ${orders.map((o) => `"${o.column}" ${o.ascending ? "asc" : "desc"}`).join(", ")}`
          : "";
      let paginationSql = "";
      if (limitRaw !== null) {
        params.push(Math.max(0, limitRaw));
        paginationSql += ` limit $${params.length}`;
      }
      if (offsetRaw !== null) {
        params.push(Math.max(0, offsetRaw));
        paginationSql += ` offset $${params.length}`;
      }

      const rows = (await sql.unsafe(
        `select ${selectSql} from "${table}" ${whereSql} ${orderSql} ${paginationSql}`,
        params as never[],
      )) as unknown as Record<string, unknown>[];

      const single = typeof input.single === "string" ? input.single : null;
      if (single === "single") {
        if (rows.length !== 1) {
          return {
            status: 200,
            body: { data: null, error: { code: "PGRST116", message: "Expected exactly one row." } },
          };
        }
        return {
          status: 200,
          body: { data: rows[0] ? serializeRow(rows[0], columns) : null, error: null },
        };
      }
      if (single === "maybeSingle") {
        return {
          status: 200,
          body: { data: rows[0] ? serializeRow(rows[0], columns) : null, error: null },
        };
      }
      return {
        status: 200,
        body: { data: rows.map((r) => serializeRow(r, columns)), error: null, count },
      };
    }

    if (op === "insert" || op === "update" || op === "upsert") {
      const payload = input.payload;
      if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
        return fail("A row payload is required.");
      }
      const entries = Object.entries(payload as Record<string, unknown>);
      for (const [key] of entries) {
        if (!columns.has(key)) return fail(`Unknown column: ${key}`);
      }
      if (entries.length === 0) return fail("A row payload is required.");

      if (op === "insert") {
        const names = entries.map(([k]) => `"${k}"`).join(", ");
        const values = entries.map(([, v]) => {
          params.push(v);
          return `$${params.length}`;
        });
        const rows = (await sql.unsafe(
          `insert into "${table}" (${names}) values (${values.join(", ")}) returning *`,
          params as never[],
        )) as unknown as Record<string, unknown>[];
        return {
          status: 200,
          body: { data: rows[0] ? serializeRow(rows[0], columns) : null, error: null },
        };
      }

      if (op === "update") {
        if (filters.length === 0) return fail("Refusing to update without a filter.");
        const sets = entries.map(([k, v]) => {
          params.push(v);
          return `"${k}" = $${params.length}`;
        });
        const rows = (await sql.unsafe(
          `update "${table}" set ${sets.join(", ")} where ${where.join(" and ")} returning *`,
          params as never[],
        )) as unknown as Record<string, unknown>[];
        return {
          status: 200,
          body: { data: rows[0] ? serializeRow(rows[0], columns) : null, error: null },
        };
      }

      // upsert
      const conflict = typeof input.onConflict === "string" ? input.onConflict : "";
      if (conflict && !columns.has(conflict)) return fail(`Unknown column: ${conflict}`);
      const names = entries.map(([k]) => `"${k}"`).join(", ");
      const values = entries.map(([, v]) => {
        params.push(v);
        return `$${params.length}`;
      });
      const updatable = entries.map(([k]) => k).filter((k) => k !== (conflict || "id"));
      const conflictSql = conflict
        ? `on conflict ("${conflict}") do update set ${updatable
            .map((k) => `"${k}" = excluded."${k}"`)
            .join(", ")}`
        : "";
      const rows = (await sql.unsafe(
        `insert into "${table}" (${names}) values (${values.join(", ")}) ${conflictSql} returning *`,
        params as never[],
      )) as unknown as Record<string, unknown>[];
      return {
        status: 200,
        body: { data: rows[0] ? serializeRow(rows[0], columns) : null, error: null },
      };
    }

    // delete
    if (op === "delete") {
      if (filters.length === 0) return fail("Refusing to delete without a filter.");
      const rows = (await sql.unsafe(
        `delete from "${table}" ${whereSql} returning *`,
        params as never[],
      )) as unknown as Record<string, unknown>[];
      return {
        status: 200,
        body: { data: rows[0] ? serializeRow(rows[0], columns) : null, error: null },
      };
    }
    return fail("Unknown operation.");
  } catch (error) {
    const err = error as { code?: string; message?: string };
    if (err.code === "23505") {
      return fail(err.message ?? "A record with that value already exists.", "23505", 409);
    }
    console.error(`[admin-query] ${table}.${op} failed: ${err.message ?? "unknown"}`);
    return fail(err.message ?? "The database request failed.", err.code, 400);
  }
}
