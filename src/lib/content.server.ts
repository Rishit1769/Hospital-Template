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
import { getSql } from "./db.server";

// Public, read-only data access against the local Postgres database.

function fail(what: string, error: { message?: string }): never {
  console.error(`[content] ${what} failed: ${error?.message ?? "unknown error"}`);
  throw new Error("Content could not be loaded");
}

const DOCTOR_COLUMNS = `
  d.id, d.slug, d.name, d.qualifications, d.designation, d.years_experience,
  d.availability, d.bio, d.languages, d.image_url, d.is_demo,
  case when dep.id is null then null
       else json_build_object('name', dep.name, 'slug', dep.slug) end as department
`;

const DOCTOR_JOIN = `
  from doctors d
  left join departments dep on dep.id = d.department_id
`;

export async function fetchSite(): Promise<SiteData> {
  try {
    const sql = getSql();
    const [settingsRows, departments, announcements] = await Promise.all([
      sql`select *, updated_at::text as updated_at from site_settings where id = 1 limit 1`,
      sql`select id, slug, name, tagline from departments order by sort_order asc, name asc`,
      sql`
        select id, title, body, link_url, is_active, published_at::text as published_at,
               created_at::text as created_at
        from announcements
        where is_active = true
        order by published_at desc, id asc
        limit 1
      `,
    ]);
    const settings = settingsRows[0];
    if (!settings) throw new Error("site_settings row 1 missing");
    return {
      settings: settings as unknown as SiteData["settings"],
      departments: departments as unknown as SiteData["departments"],
      announcement: (announcements[0] ?? null) as unknown as SiteData["announcement"],
    };
  } catch (error) {
    fail("site", error as { message?: string });
  }
}

export async function fetchDepartments(): Promise<DepartmentCard[]> {
  try {
    const sql = getSql();
    const rows = await sql`
      select id, slug, name, tagline, summary, image_url
      from departments
      order by sort_order asc, name asc
    `;
    return rows as unknown as DepartmentCard[];
  } catch (error) {
    fail("departments", error as { message?: string });
  }
}

export async function fetchDoctors(): Promise<DoctorCard[]> {
  try {
    const sql = getSql();
    const rows = await sql.unsafe(
      `select ${DOCTOR_COLUMNS} ${DOCTOR_JOIN} where d.is_active = true order by d.sort_order asc, d.id asc`,
    );
    return rows as unknown as DoctorCard[];
  } catch (error) {
    fail("doctors", error as { message?: string });
  }
}

export async function fetchDoctor(slug: string): Promise<DoctorCard | null> {
  try {
    const sql = getSql();
    const rows = await sql.unsafe(
      `select ${DOCTOR_COLUMNS} ${DOCTOR_JOIN} where d.is_active = true and d.slug = $1 limit 1`,
      [slug],
    );
    return (rows[0] ?? null) as unknown as DoctorCard | null;
  } catch (error) {
    fail("doctor", error as { message?: string });
  }
}

export async function fetchDepartment(
  slug: string,
): Promise<{ department: Department; doctors: DoctorCard[] } | null> {
  try {
    const sql = getSql();
    const departments = await sql`select * from departments where slug = ${slug} limit 1`;
    const department = departments[0];
    if (!department) return null;
    const departmentId = department["id"] as string;
    const doctors = await sql.unsafe(
      `select ${DOCTOR_COLUMNS} ${DOCTOR_JOIN} where d.is_active = true and d.department_id = $1 order by d.sort_order asc, d.id asc`,
      [departmentId],
    );
    return {
      department: department as unknown as Department,
      doctors: doctors as unknown as DoctorCard[],
    };
  } catch (error) {
    fail("department", error as { message?: string });
  }
}

export async function fetchArticles(limit = 60): Promise<ArticleCard[]> {
  try {
    const sql = getSql();
    const rows = await sql`
      select id, slug, title, excerpt, category, author_name, author_role, image_url,
             published_at::text as published_at
      from articles
      where is_published = true
      order by published_at desc, id asc
      limit ${limit}
    `;
    return rows as unknown as ArticleCard[];
  } catch (error) {
    fail("articles", error as { message?: string });
  }
}

export async function fetchArticle(slug: string): Promise<Article | null> {
  try {
    const sql = getSql();
    const rows = await sql`
      select *, published_at::text as published_at, created_at::text as created_at
      from articles
      where is_published = true and slug = ${slug}
      limit 1
    `;
    return (rows[0] ?? null) as unknown as Article | null;
  } catch (error) {
    fail("article", error as { message?: string });
  }
}

export async function fetchPackages(): Promise<CheckupPackage[]> {
  try {
    const sql = getSql();
    const rows = await sql`
      select *
      from checkup_packages
      where is_active = true
      order by sort_order asc, name asc
    `;
    return rows as unknown as CheckupPackage[];
  } catch (error) {
    fail("packages", error as { message?: string });
  }
}

export async function fetchHome(): Promise<HomeData> {
  try {
    const sql = getSql();
    const [departments, doctors, stats, testimonials, articles] = await Promise.all([
      fetchDepartments(),
      fetchDoctors(),
      sql`select * from stats order by sort_order asc, id asc`,
      sql`select * from testimonials where is_published = true order by sort_order asc, id asc`,
      fetchArticles(4),
    ]);
    return {
      departments,
      doctors,
      stats: stats as unknown as HomeData["stats"],
      testimonials: testimonials as unknown as HomeData["testimonials"],
      articles,
    };
  } catch (error) {
    fail("home", error as { message?: string });
  }
}
