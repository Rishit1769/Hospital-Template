import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import type {
  Article,
  ArticleCard,
  CheckupPackage,
  Department,
  DepartmentCard,
  DoctorCard,
  HomeData,
  SiteData,
} from "./content.types";

// Public, read-only client. Row-level security limits it to published content.
function db() {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new Error("Content service is not configured");
  return createClient<Database>(url, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) {
          h.delete("Authorization");
        }
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
}

function fail(what: string, error: { message: string }): never {
  console.error(`[content] ${what} failed: ${error.message}`);
  throw new Error("Content could not be loaded");
}

const DOCTOR_COLUMNS =
  "id, slug, name, qualifications, designation, years_experience, availability, bio, languages, image_url, is_demo, department:departments(name, slug)";
const ARTICLE_CARD_COLUMNS =
  "id, slug, title, excerpt, category, author_name, author_role, image_url, published_at";
const DEPARTMENT_CARD_COLUMNS = "id, slug, name, tagline, summary, image_url";

export async function fetchSite(): Promise<SiteData> {
  const client = db();
  const [settings, departments, announcement] = await Promise.all([
    client.from("site_settings").select("*").eq("id", 1).single(),
    client.from("departments").select("id, slug, name, tagline").order("sort_order").order("name"),
    client
      .from("announcements")
      .select("*")
      .eq("is_active", true)
      .order("published_at", { ascending: false })
      .order("id")
      .limit(1),
  ]);
  if (settings.error) fail("settings", settings.error);
  if (departments.error) fail("departments", departments.error);
  if (announcement.error) fail("announcements", announcement.error);
  return {
    settings: settings.data,
    departments: departments.data,
    announcement: announcement.data[0] ?? null,
  };
}

export async function fetchDepartments(): Promise<DepartmentCard[]> {
  const { data, error } = await db()
    .from("departments")
    .select(DEPARTMENT_CARD_COLUMNS)
    .order("sort_order")
    .order("name");
  if (error) fail("departments", error);
  return data;
}

export async function fetchDoctors(): Promise<DoctorCard[]> {
  const { data, error } = await db()
    .from("doctors")
    .select(DOCTOR_COLUMNS)
    .eq("is_active", true)
    .order("sort_order")
    .order("id");
  if (error) fail("doctors", error);
  return data;
}

export async function fetchDoctor(slug: string): Promise<DoctorCard | null> {
  const { data, error } = await db()
    .from("doctors")
    .select(DOCTOR_COLUMNS)
    .eq("is_active", true)
    .eq("slug", slug)
    .maybeSingle();
  if (error) fail("doctor", error);
  return data;
}

export async function fetchDepartment(
  slug: string,
): Promise<{ department: Department; doctors: DoctorCard[] } | null> {
  const client = db();
  const { data: department, error } = await client
    .from("departments")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();
  if (error) fail("department", error);
  if (!department) return null;
  const doctors = await client
    .from("doctors")
    .select(DOCTOR_COLUMNS)
    .eq("is_active", true)
    .eq("department_id", department.id)
    .order("sort_order")
    .order("id");
  if (doctors.error) fail("department doctors", doctors.error);
  return { department, doctors: doctors.data };
}

export async function fetchArticles(limit = 60): Promise<ArticleCard[]> {
  const { data, error } = await db()
    .from("articles")
    .select(ARTICLE_CARD_COLUMNS)
    .eq("is_published", true)
    .order("published_at", { ascending: false })
    .order("id")
    .limit(limit);
  if (error) fail("articles", error);
  return data;
}

export async function fetchArticle(slug: string): Promise<Article | null> {
  const { data, error } = await db()
    .from("articles")
    .select("*")
    .eq("is_published", true)
    .eq("slug", slug)
    .maybeSingle();
  if (error) fail("article", error);
  return data;
}

export async function fetchPackages(): Promise<CheckupPackage[]> {
  const { data, error } = await db()
    .from("checkup_packages")
    .select("*")
    .eq("is_active", true)
    .order("sort_order")
    .order("name");
  if (error) fail("packages", error);
  return data;
}

export async function fetchHome(): Promise<HomeData> {
  const client = db();
  const [departments, doctors, stats, testimonials, articles] = await Promise.all([
    fetchDepartments(),
    fetchDoctors(),
    client.from("stats").select("*").order("sort_order").order("id"),
    client.from("testimonials").select("*").eq("is_published", true).order("sort_order").order("id"),
    fetchArticles(4),
  ]);
  if (stats.error) fail("stats", stats.error);
  if (testimonials.error) fail("testimonials", testimonials.error);
  return { departments, doctors, stats: stats.data, testimonials: testimonials.data, articles };
}
