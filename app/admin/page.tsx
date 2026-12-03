import { redirect } from "next/navigation";
import {
  AdminDashboard,
  type AdminExperienceRow,
  type AdminProjectRow,
} from "@/components/admin-dashboard";
import { CV_URL } from "@/lib/content";
import { isAllowedAdminEmail } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    redirect("/login");
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !isAllowedAdminEmail(user.email)) {
    redirect("/login");
  }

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

  const projects: AdminProjectRow[] = projectsRes.data ?? [];
  const experiences: AdminExperienceRow[] = experiencesRes.data ?? [];
  const cvUrl = settingsRes.data?.cv_url || CV_URL;

  return (
    <AdminDashboard
      userEmail={user.email ?? "admin"}
      initialProjects={projects}
      initialExperiences={experiences}
      initialCvUrl={cvUrl}
    />
  );
}
