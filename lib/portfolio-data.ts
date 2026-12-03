import {
  CV_URL,
  defaultProjects,
  experiences as defaultExperiences,
  type ExperienceItem,
  type ProjectItem,
} from "@/lib/content";
import { createSupabasePublicClient } from "@/lib/supabase/public";

const DEFAULT_PROJECT_SIZES =
  "(max-width: 767px) 86vw, (max-width: 1240px) 50vw, 620px";

export type PortfolioData = {
  projects: ProjectItem[];
  experiences: ExperienceItem[];
  cvUrl: string;
};

export async function getPortfolioData(): Promise<PortfolioData> {
  const supabase = createSupabasePublicClient();
  if (!supabase) {
    return {
      projects: defaultProjects,
      experiences: defaultExperiences,
      cvUrl: CV_URL,
    };
  }

  try {
    const [projectsRes, experiencesRes, settingsRes] = await Promise.all([
      supabase
        .from("projects")
        .select("id, slug, title, image_url, alt, tags, description, contain, sort_order")
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: false }),
      supabase
        .from("experiences")
        .select("id, title, org, period, description, highlights, sort_order")
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: false }),
      supabase
        .from("site_settings")
        .select("cv_url")
        .eq("id", 1)
        .maybeSingle(),
    ]);

    const projects: ProjectItem[] =
      !projectsRes.error && projectsRes.data && projectsRes.data.length > 0
        ? projectsRes.data.map((row) => ({
            id: row.id,
            slug: row.slug,
            title: row.title,
            image: row.image_url,
            alt: row.alt || row.title,
            tags: Array.isArray(row.tags) ? row.tags : [],
            description: row.description,
            contain: Boolean(row.contain),
            sizes: DEFAULT_PROJECT_SIZES,
            sort_order: row.sort_order ?? 0,
          }))
        : defaultProjects;

    const experiences: ExperienceItem[] =
      !experiencesRes.error &&
      experiencesRes.data &&
      experiencesRes.data.length > 0
        ? experiencesRes.data.map((row) => ({
            id: row.id,
            title: row.title,
            org: row.org,
            period: row.period ?? undefined,
            description: row.description ?? undefined,
            highlights: Array.isArray(row.highlights) ? row.highlights : [],
            sort_order: row.sort_order ?? 0,
          }))
        : defaultExperiences;

    const cvUrl =
      !settingsRes.error && settingsRes.data?.cv_url
        ? settingsRes.data.cv_url
        : CV_URL;

    return { projects, experiences, cvUrl };
  } catch {
    return {
      projects: defaultProjects,
      experiences: defaultExperiences,
      cvUrl: CV_URL,
    };
  }
}
