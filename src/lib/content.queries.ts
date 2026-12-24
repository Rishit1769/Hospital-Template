import { queryOptions } from "@tanstack/react-query";
import { notFound } from "@tanstack/react-router";
import {
  getArticle,
  getArticles,
  getDepartment,
  getDepartments,
  getDoctor,
  getDoctors,
  getHome,
  getPackages,
  getSite,
} from "./content.functions";

const staleTime = 60_000;
const isSlug = (s: string) => /^[a-z0-9-]{1,160}$/.test(s);

export const siteQuery = queryOptions({ queryKey: ["site"], queryFn: () => getSite(), staleTime });
export const homeQuery = queryOptions({ queryKey: ["home"], queryFn: () => getHome(), staleTime });
export const departmentsQuery = queryOptions({
  queryKey: ["departments"],
  queryFn: () => getDepartments(),
  staleTime,
});
export const doctorsQuery = queryOptions({
  queryKey: ["doctors"],
  queryFn: () => getDoctors(),
  staleTime,
});
export const articlesQuery = queryOptions({
  queryKey: ["articles"],
  queryFn: () => getArticles(),
  staleTime,
});
export const packagesQuery = queryOptions({
  queryKey: ["packages"],
  queryFn: () => getPackages(),
  staleTime,
});

export const departmentQuery = (slug: string) =>
  queryOptions({
    queryKey: ["department", slug],
    queryFn: async () => {
      const result = isSlug(slug) ? await getDepartment({ data: { slug } }) : null;
      if (!result) throw notFound();
      return result;
    },
    staleTime,
  });

export const doctorQuery = (slug: string) =>
  queryOptions({
    queryKey: ["doctor", slug],
    queryFn: async () => {
      const result = isSlug(slug) ? await getDoctor({ data: { slug } }) : null;
      if (!result) throw notFound();
      return result;
    },
    staleTime,
  });

export const articleQuery = (slug: string) =>
  queryOptions({
    queryKey: ["article", slug],
    queryFn: async () => {
      const result = isSlug(slug) ? await getArticle({ data: { slug } }) : null;
      if (!result) throw notFound();
      return result;
    },
    staleTime,
  });
