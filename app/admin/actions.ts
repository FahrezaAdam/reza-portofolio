"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isAllowedAdminEmail } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";

async function requireAdmin() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    throw new Error("Supabase belum dikonfigurasi.");
  }

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user || !isAllowedAdminEmail(user.email)) {
    throw new Error("Unauthorized. Silakan login kembali.");
  }

  return supabase;
}

function slugify(value: string): string {
  const base = value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return base || "project";
}

export async function updateCvUrlAction(cvUrl: string) {
  const supabase = await requireAdmin();
  const trimmed = cvUrl.trim();
  if (!trimmed) {
    throw new Error("URL CV tidak boleh kosong.");
  }

  const { error } = await supabase.from("site_settings").upsert(
    {
      id: 1,
      cv_url: trimmed,
      cv_updated_at: new Date().toISOString(),
    },
    { onConflict: "id" },
  );

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/");
  revalidatePath("/admin");
}

export type ProjectInput = {
  id?: string;
  title: string;
  image_url: string;
  alt: string;
  tags: string[];
  description: string;
  contain: boolean;
  sort_order: number;
};

export async function upsertProjectAction(input: ProjectInput) {
  const supabase = await requireAdmin();

  const payload = {
    title: input.title.trim(),
    image_url: input.image_url.trim(),
    alt: input.alt.trim() || input.title.trim(),
    tags: input.tags.map((tag) => tag.trim()).filter(Boolean),
    description: input.description.trim(),
    contain: input.contain,
    sort_order: Number.isFinite(input.sort_order) ? input.sort_order : 0,
    updated_at: new Date().toISOString(),
  };

  if (!payload.title || !payload.image_url || !payload.description) {
    throw new Error("Title, Image URL, dan Description wajib diisi.");
  }

  if (input.id) {
    const { error } = await supabase
      .from("projects")
      .update(payload)
      .eq("id", input.id);

    if (error) {
      throw new Error(error.message);
    }
  } else {
    const slug = `${slugify(payload.title)}-${Date.now().toString(36).slice(-4)}`;
    const { error } = await supabase
      .from("projects")
      .insert({ ...payload, slug });

    if (error) {
      throw new Error(error.message);
    }
  }

  revalidatePath("/");
  revalidatePath("/admin");
}

export async function deleteProjectAction(id: string) {
  const supabase = await requireAdmin();
  const { error } = await supabase.from("projects").delete().eq("id", id);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/");
  revalidatePath("/admin");
}

export type ExperienceInput = {
  id?: string;
  title: string;
  org: string;
  period?: string;
  description?: string;
  highlights: string[];
  sort_order: number;
};

export async function upsertExperienceAction(input: ExperienceInput) {
  const supabase = await requireAdmin();

  const payload = {
    title: input.title.trim(),
    org: input.org.trim(),
    period: input.period?.trim() || null,
    description: input.description?.trim() || null,
    highlights: input.highlights.map((item) => item.trim()).filter(Boolean),
    sort_order: Number.isFinite(input.sort_order) ? input.sort_order : 0,
    updated_at: new Date().toISOString(),
  };

  if (!payload.title || !payload.org) {
    throw new Error("Title dan Organization wajib diisi.");
  }

  if (input.id) {
    const { error } = await supabase
      .from("experiences")
      .update(payload)
      .eq("id", input.id);

    if (error) {
      throw new Error(error.message);
    }
  } else {
    const { error } = await supabase.from("experiences").insert(payload);

    if (error) {
      throw new Error(error.message);
    }
  }

  revalidatePath("/");
  revalidatePath("/admin");
}

export async function deleteExperienceAction(id: string) {
  const supabase = await requireAdmin();
  const { error } = await supabase.from("experiences").delete().eq("id", id);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/");
  revalidatePath("/admin");
}

export async function signOutAction() {
  const supabase = await createSupabaseServerClient();
  if (supabase) {
    await supabase.auth.signOut();
  }
  redirect("/login");
}
