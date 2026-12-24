import type { Tables } from "@/integrations/supabase/types";

export type SiteSettings = Tables<"site_settings">;
export type Department = Tables<"departments">;
export type Article = Tables<"articles">;
export type CheckupPackage = Tables<"checkup_packages">;
export type Announcement = Tables<"announcements">;
export type Stat = Tables<"stats">;
export type Testimonial = Tables<"testimonials">;

export type DepartmentLink = Pick<Department, "id" | "slug" | "name" | "tagline">;
export type DepartmentCard = Pick<
  Department,
  "id" | "slug" | "name" | "tagline" | "summary" | "image_url"
>;

export type DoctorCard = Pick<
  Tables<"doctors">,
  | "id"
  | "slug"
  | "name"
  | "qualifications"
  | "designation"
  | "years_experience"
  | "availability"
  | "bio"
  | "languages"
  | "image_url"
  | "is_demo"
> & { department: { name: string; slug: string } | null };

export type ArticleCard = Pick<
  Article,
  | "id"
  | "slug"
  | "title"
  | "excerpt"
  | "category"
  | "author_name"
  | "author_role"
  | "image_url"
  | "published_at"
>;

export type SiteData = {
  settings: SiteSettings;
  departments: DepartmentLink[];
  announcement: Announcement | null;
};

export type HomeData = {
  departments: DepartmentCard[];
  doctors: DoctorCard[];
  stats: Stat[];
  testimonials: Testimonial[];
  articles: ArticleCard[];
};
