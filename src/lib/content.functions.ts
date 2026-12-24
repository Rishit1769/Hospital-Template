import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import {
  fetchArticle,
  fetchArticles,
  fetchDepartment,
  fetchDepartments,
  fetchDoctor,
  fetchDoctors,
  fetchHome,
  fetchPackages,
  fetchSite,
} from "./content.server";

const slugInput = (d: unknown) =>
  z.object({ slug: z.string().min(1).max(160).regex(/^[a-z0-9-]+$/) }).parse(d);

export const getSite = createServerFn({ method: "GET" }).handler(() => fetchSite());
export const getHome = createServerFn({ method: "GET" }).handler(() => fetchHome());
export const getDepartments = createServerFn({ method: "GET" }).handler(() => fetchDepartments());
export const getDoctors = createServerFn({ method: "GET" }).handler(() => fetchDoctors());
export const getArticles = createServerFn({ method: "GET" }).handler(() => fetchArticles());
export const getPackages = createServerFn({ method: "GET" }).handler(() => fetchPackages());

export const getDepartment = createServerFn({ method: "GET" })
  .inputValidator(slugInput)
  .handler(({ data }) => fetchDepartment(data.slug));

export const getDoctor = createServerFn({ method: "GET" })
  .inputValidator(slugInput)
  .handler(({ data }) => fetchDoctor(data.slug));

export const getArticle = createServerFn({ method: "GET" })
  .inputValidator(slugInput)
  .handler(({ data }) => fetchArticle(data.slug));
