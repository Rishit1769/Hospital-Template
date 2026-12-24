export type FieldType =
  | "text"
  | "textarea"
  | "longtext"
  | "number"
  | "boolean"
  | "date"
  | "lines"
  | "image"
  | "video"
  | "department";

export type Field = {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  help?: string;
};

export type Resource = {
  key: string;
  table: string;
  title: string;
  singular: string;
  description: string;
  titleField: string;
  subtitleField?: string;
  visibleField?: string;
  slugFrom?: string;
  orderBy: { column: string; ascending: boolean };
  fields: Field[];
  defaults: Record<string, unknown>;
};

const seoFields: Field[] = [
  { name: "seo_title", label: "Search title", type: "text", help: "Shown in search results. Leave blank to use the name." },
  { name: "seo_description", label: "Search description", type: "textarea", help: "One or two sentences shown in search results." },
];

export const RESOURCES: Resource[] = [
  {
    key: "doctors",
    table: "doctors",
    title: "Doctors",
    singular: "doctor",
    description: "Profiles shown in the doctor directory and on speciality pages.",
    titleField: "name",
    subtitleField: "qualifications",
    visibleField: "is_active",
    slugFrom: "name",
    orderBy: { column: "sort_order", ascending: true },
    fields: [
      { name: "name", label: "Name", type: "text", required: true },
      { name: "slug", label: "Web address name", type: "text", help: "Leave blank to create it from the name." },
      { name: "qualifications", label: "Medical qualifications", type: "text" },
      { name: "designation", label: "Designation", type: "text" },
      { name: "department_id", label: "Speciality", type: "department" },
      { name: "years_experience", label: "Years of experience", type: "number" },
      { name: "availability", label: "Consultation availability", type: "text" },
      { name: "languages", label: "Languages", type: "lines", help: "One per line." },
      { name: "bio", label: "Profile", type: "longtext" },
      { name: "image_url", label: "Portrait", type: "image" },
      { name: "sort_order", label: "Order", type: "number" },
      { name: "is_demo", label: "Mark as a demonstration profile", type: "boolean" },
      { name: "is_active", label: "Show on the website", type: "boolean" },
    ],
    defaults: { is_active: true, is_demo: false, sort_order: 0, languages: [] },
  },
  {
    key: "departments",
    table: "departments",
    title: "Medical departments",
    singular: "department",
    description: "Specialities, each with its own page.",
    titleField: "name",
    subtitleField: "tagline",
    slugFrom: "name",
    orderBy: { column: "sort_order", ascending: true },
    fields: [
      { name: "name", label: "Name", type: "text", required: true },
      { name: "slug", label: "Web address name", type: "text", help: "Leave blank to create it from the name." },
      { name: "tagline", label: "Tagline", type: "text" },
      { name: "summary", label: "Summary", type: "textarea" },
      { name: "description", label: "Description", type: "longtext", help: "Leave a blank line between paragraphs." },
      { name: "services", label: "Services", type: "lines", help: "One per line." },
      { name: "conditions", label: "Conditions commonly seen", type: "lines", help: "One per line." },
      { name: "image_url", label: "Photograph", type: "image" },
      { name: "sort_order", label: "Order", type: "number" },
      ...seoFields,
    ],
    defaults: { sort_order: 0, services: [], conditions: [] },
  },
  {
    key: "articles",
    table: "articles",
    title: "Health articles",
    singular: "article",
    description: "Articles in the Health and Wellness section.",
    titleField: "title",
    subtitleField: "category",
    visibleField: "is_published",
    slugFrom: "title",
    orderBy: { column: "published_at", ascending: false },
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "slug", label: "Web address name", type: "text", help: "Leave blank to create it from the title." },
      { name: "category", label: "Category", type: "text", help: "For example: Preventive healthcare, Medical awareness, Doctor-authored articles." },
      { name: "excerpt", label: "Short summary", type: "textarea" },
      { name: "body", label: "Article text", type: "longtext", help: "Leave a blank line between paragraphs. Start a line with ## for a sub-heading." },
      { name: "author_name", label: "Author", type: "text" },
      { name: "author_role", label: "Author's role", type: "text" },
      { name: "published_at", label: "Publication date", type: "date" },
      { name: "image_url", label: "Photograph", type: "image" },
      { name: "is_published", label: "Published", type: "boolean" },
      ...seoFields,
    ],
    defaults: { is_published: false, category: "Preventive healthcare" },
  },
  {
    key: "packages",
    table: "checkup_packages",
    title: "Health checkup packages",
    singular: "package",
    description: "Packages listed on the Health Checkups page.",
    titleField: "name",
    subtitleField: "audience",
    visibleField: "is_active",
    slugFrom: "name",
    orderBy: { column: "sort_order", ascending: true },
    fields: [
      { name: "name", label: "Name", type: "text", required: true },
      { name: "slug", label: "Web address name", type: "text", help: "Leave blank to create it from the name." },
      { name: "audience", label: "Who it is for", type: "text" },
      { name: "summary", label: "Summary", type: "textarea" },
      { name: "includes", label: "What it includes", type: "lines", help: "One per line." },
      { name: "price_label", label: "Price", type: "text", help: "For example: ₹2,500 or Price on request." },
      { name: "sort_order", label: "Order", type: "number" },
      { name: "is_active", label: "Show on the website", type: "boolean" },
    ],
    defaults: { is_active: true, sort_order: 0, includes: [] },
  },
  {
    key: "announcements",
    table: "announcements",
    title: "Announcements",
    singular: "announcement",
    description: "The most recent active announcement appears on the homepage.",
    titleField: "title",
    subtitleField: "body",
    visibleField: "is_active",
    orderBy: { column: "published_at", ascending: false },
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "body", label: "Text", type: "textarea" },
      { name: "published_at", label: "Date", type: "date" },
      { name: "is_active", label: "Show on the website", type: "boolean" },
    ],
    defaults: { is_active: true },
  },
  {
    key: "stats",
    table: "stats",
    title: "Key figures",
    singular: "figure",
    description: "Numbers on the homepage. A figure is shown only once it is marked as verified.",
    titleField: "label",
    visibleField: "is_verified",
    orderBy: { column: "sort_order", ascending: true },
    fields: [
      { name: "label", label: "Label", type: "text", required: true },
      { name: "value", label: "Number", type: "number", required: true },
      { name: "suffix", label: "Text after the number", type: "text", help: "For example: + or /7." },
      { name: "sort_order", label: "Order", type: "number" },
      { name: "is_verified", label: "Verified by the hospital (show the number)", type: "boolean" },
    ],
    defaults: { is_verified: false, sort_order: 0, value: 0 },
  },
  {
    key: "testimonials",
    table: "testimonials",
    title: "Patient experiences",
    singular: "patient experience",
    description: "Publish only genuine quotes that the patient has authorised in writing.",
    titleField: "attribution",
    subtitleField: "quote",
    visibleField: "is_published",
    orderBy: { column: "sort_order", ascending: true },
    fields: [
      { name: "quote", label: "Quote", type: "textarea", required: true },
      { name: "attribution", label: "Attribution", type: "text", help: "As the patient agreed to be named." },
      { name: "context", label: "Context", type: "text", help: "For example: Orthopaedics patient." },
      { name: "sort_order", label: "Order", type: "number" },
      { name: "is_demo", label: "Mark as a demonstration placeholder", type: "boolean" },
      { name: "is_published", label: "Show on the website", type: "boolean" },
    ],
    defaults: { is_published: true, is_demo: false, sort_order: 0 },
  },
];

export const getResource = (key: string) => RESOURCES.find((r) => r.key === key);

export const SETTINGS_GROUPS: { title: string; description: string; fields: Field[] }[] = [
  {
    title: "Hospital information",
    description: "The hospital's name and location as shown across the website.",
    fields: [
      { name: "hospital_name", label: "Hospital name", type: "text", required: true },
      { name: "short_name", label: "Short name", type: "text", required: true, help: "Shown large in the logo." },
      { name: "city", label: "City", type: "text", required: true },
      { name: "address", label: "Address", type: "textarea", required: true },
      { name: "map_query", label: "Map location", type: "text", required: true, help: "The address or place name to show on the map." },
      { name: "opd_timings", label: "OPD timings", type: "textarea", required: true },
      { name: "about_image_url", label: "Building photograph", type: "image" },
    ],
  },
  {
    title: "Contact and emergency numbers",
    description: "Check these carefully: patients rely on them.",
    fields: [
      { name: "phone_emergency", label: "Emergency number", type: "text", required: true },
      { name: "phone_general", label: "General enquiry number", type: "text", required: true },
      { name: "phone_appointments", label: "Appointments number", type: "text", required: true },
      { name: "whatsapp_number", label: "WhatsApp number", type: "text", help: "With country code. Leave blank to hide the WhatsApp option." },
      { name: "email_general", label: "Email address", type: "text", required: true },
      { name: "social_facebook", label: "Facebook link", type: "text" },
      { name: "social_instagram", label: "Instagram link", type: "text" },
      { name: "social_linkedin", label: "LinkedIn link", type: "text" },
      { name: "social_youtube", label: "YouTube link", type: "text" },
    ],
  },
  {
    title: "Homepage hero",
    description: "The opening video, photograph and words on the homepage.",
    fields: [
      { name: "hero_eyebrow", label: "Small introductory text", type: "text", required: true },
      { name: "hero_headline", label: "Main headline", type: "textarea", required: true, help: "Each line appears on its own line." },
      { name: "hero_subtext", label: "Supporting text", type: "textarea", required: true },
      { name: "hero_video_url", label: "Hero video", type: "video", help: "MP4, ideally under 5 MB, 6 to 10 seconds, without sound." },
      { name: "hero_video_mobile_url", label: "Hero video for phones", type: "video", help: "A smaller version of the same video." },
      { name: "hero_poster_url", label: "Hero photograph", type: "image", help: "Shown while the video loads and when video is turned off." },
    ],
  },
  {
    title: "Search and sharing",
    description: "How the homepage appears in search results and when shared.",
    fields: [
      { name: "seo_title", label: "Homepage title", type: "text", required: true },
      { name: "seo_description", label: "Homepage description", type: "textarea", required: true },
      { name: "show_demo_notice", label: "Show the demonstration-content notices", type: "boolean", help: "Turn off once all content has been verified." },
    ],
  },
];
