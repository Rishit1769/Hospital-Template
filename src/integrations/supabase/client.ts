// Local self-hosted data + auth client.
//
// Exposes the small subset of the Supabase JS API that the staff dashboard uses,
// backed by this app's own /api/admin/* and /api/staff/* endpoints and a signed
// session cookie. No external backend is contacted.

type QueryError = { code?: string; message: string };
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type QueryResponse<T = any> = { data: T; error: QueryError | null; count?: number | null };

type SessionUser = { id: string; email: string; role?: string };

type AuthEvent = "SIGNED_IN" | "SIGNED_OUT" | "USER_UPDATED";

const listeners = new Set<(event: AuthEvent) => void>();
let cachedUser: SessionUser | null | undefined;

async function fetchSessionUser(force = false): Promise<SessionUser | null> {
  if (typeof window === "undefined") return null;
  if (!force && cachedUser !== undefined) return cachedUser;
  try {
    const res = await fetch("/api/staff/session", { credentials: "same-origin" });
    if (!res.ok) {
      cachedUser = null;
      return null;
    }
    const json = (await res.json()) as { user?: SessionUser | null };
    cachedUser = json.user ?? null;
  } catch {
    cachedUser = null;
  }
  return cachedUser ?? null;
}

function emit(event: AuthEvent) {
  for (const listener of listeners) {
    try {
      listener(event);
    } catch {
      // A listener must never break the caller.
    }
  }
}

type Filter = { column: string; value: unknown };
type Order = { column: string; ascending: boolean };

// eslint-disable-next-line @typescript-eslint/no-explicit-any
class QueryBuilder<T = any> implements PromiseLike<QueryResponse<T>> {
  private table: string;
  private op: "select" | "insert" | "update" | "upsert" | "delete" = "select";
  private columns = "*";
  private filters: Filter[] = [];
  private orders: Order[] = [];
  private limitValue: number | null = null;
  private offsetValue: number | null = null;
  private countMode = false;
  private headMode = false;
  private singleMode: "single" | "maybeSingle" | null = null;
  private payload: Record<string, unknown> | null = null;
  private onConflict: string | null = null;

  constructor(table: string) {
    this.table = table;
  }

  select(columns = "*", options?: { count?: "exact"; head?: boolean }): this {
    this.columns = columns;
    if (options?.count === "exact") this.countMode = true;
    if (options?.head === true) this.headMode = true;
    return this;
  }

  eq(column: string, value: unknown): this {
    this.filters.push({ column, value });
    return this;
  }

  order(column: string, options?: { ascending?: boolean }): this {
    this.orders.push({ column, ascending: options?.ascending !== false });
    return this;
  }

  limit(value: number): this {
    this.limitValue = value;
    return this;
  }

  range(from: number, to: number): this {
    this.offsetValue = from;
    this.limitValue = Math.max(0, to - from + 1);
    return this;
  }

  single(): this {
    this.singleMode = "single";
    return this;
  }

  maybeSingle(): this {
    this.singleMode = "maybeSingle";
    return this;
  }

  insert(payload: Record<string, unknown>): this {
    this.op = "insert";
    this.payload = payload;
    return this;
  }

  update(payload: Record<string, unknown>): this {
    this.op = "update";
    this.payload = payload;
    return this;
  }

  upsert(payload: Record<string, unknown>, options?: { onConflict?: string }): this {
    this.op = "upsert";
    this.payload = payload;
    this.onConflict = options?.onConflict ?? null;
    return this;
  }

  delete(): this {
    this.op = "delete";
    return this;
  }

  private async execute(): Promise<QueryResponse<T>> {
    if (typeof window === "undefined") {
      return { data: null as T, error: { message: "Unavailable during server rendering." } };
    }
    try {
      const res = await fetch("/api/admin/query", {
        method: "POST",
        credentials: "same-origin",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          table: this.table,
          op: this.op,
          columns: this.columns,
          filters: this.filters,
          orders: this.orders,
          limit: this.limitValue,
          offset: this.offsetValue,
          count: this.countMode,
          head: this.headMode,
          single: this.singleMode,
          payload: this.payload,
          onConflict: this.onConflict,
        }),
      });
      const text = await res.text();
      let parsed: QueryResponse<T>;
      try {
        parsed = JSON.parse(text) as QueryResponse<T>;
      } catch {
        return { data: null as T, error: { message: `Unexpected response (${res.status}).` } };
      }
      if (!res.ok && !parsed.error) {
        return { data: null as T, error: { message: `Request failed (${res.status}).` } };
      }
      return parsed;
    } catch {
      return { data: null as T, error: { message: "The request could not be sent." } };
    }
  }

  then<TResult1 = QueryResponse<T>, TResult2 = never>(
    onfulfilled?: ((value: QueryResponse<T>) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null,
  ): Promise<TResult1 | TResult2> {
    return this.execute().then(onfulfilled, onrejected);
  }
}

const auth = {
  async getUser(): Promise<{ data: { user: SessionUser | null }; error: QueryError | null }> {
    const user = await fetchSessionUser(true);
    return { data: { user }, error: null };
  },
  async getSession(): Promise<{
    data: { session: { user: SessionUser } | null };
    error: QueryError | null;
  }> {
    const user = await fetchSessionUser(true);
    return { data: { session: user ? { user } : null }, error: null };
  },
  async signOut(): Promise<{ error: null }> {
    if (typeof window !== "undefined") {
      try {
        await fetch("/api/staff/logout", { method: "POST", credentials: "same-origin" });
      } catch {
        // Ignore network failure; the client state is cleared below.
      }
    }
    cachedUser = null;
    emit("SIGNED_OUT");
    return { error: null };
  },
  onAuthStateChange(callback: (event: AuthEvent) => void) {
    listeners.add(callback);
    return {
      data: {
        subscription: {
          unsubscribe: () => {
            listeners.delete(callback);
          },
        },
      },
    };
  },
};

const storage = {
  from(_bucket: string) {
    return {
      async uploadToSignedUrl() {
        return {
          data: null,
          error: { message: "Use the local upload endpoint instead." },
        };
      },
    };
  },
};

class LocalClient {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  from<T = any>(table: string): QueryBuilder<T> {
    return new QueryBuilder<T>(table);
  }
  auth = auth;
  storage = storage;
}

export const supabase = new LocalClient();
