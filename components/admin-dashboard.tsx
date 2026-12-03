"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import {
  deleteExperienceAction,
  deleteProjectAction,
  signOutAction,
  updateCvUrlAction,
  upsertExperienceAction,
  upsertProjectAction,
} from "@/app/admin/actions";
import { ThemeToggle } from "@/components/theme-toggle";
import { CV_URL } from "@/lib/content";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export type AdminProjectRow = {
  id: string;
  slug: string;
  title: string;
  image_url: string;
  alt: string;
  tags: string[];
  description: string;
  contain: boolean;
  sort_order: number;
};

export type AdminExperienceRow = {
  id: string;
  title: string;
  org: string;
  period: string | null;
  description: string | null;
  highlights: string[];
  sort_order: number;
};

type TabKey = "projects" | "experience" | "cv";

function sanitizeFilename(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]/g, "_");
}

export function AdminDashboard({
  userEmail,
  initialProjects,
  initialExperiences,
  initialCvUrl,
}: {
  userEmail: string;
  initialProjects: AdminProjectRow[];
  initialExperiences: AdminExperienceRow[];
  initialCvUrl: string;
}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabKey>("projects");
  const [status, setStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const [busy, setBusy] = useState(false);

  // Project form state
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [projectTitle, setProjectTitle] = useState("");
  const [projectImageUrl, setProjectImageUrl] = useState("");
  const [projectAlt, setProjectAlt] = useState("");
  const [projectTags, setProjectTags] = useState("");
  const [projectDescription, setProjectDescription] = useState("");
  const [projectSortOrder, setProjectSortOrder] = useState("1");
  const [projectContain, setProjectContain] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  // Experience form state
  const [editingExpId, setEditingExpId] = useState<string | null>(null);
  const [expTitle, setExpTitle] = useState("");
  const [expOrg, setExpOrg] = useState("");
  const [expPeriod, setExpPeriod] = useState("");
  const [expDescription, setExpDescription] = useState("");
  const [expHighlights, setExpHighlights] = useState("");
  const [expSortOrder, setExpSortOrder] = useState("1");

  // CV state
  const [cvUrlInput, setCvUrlInput] = useState(initialCvUrl);
  const [uploadingCv, setUploadingCv] = useState(false);

  function resetProjectForm() {
    setEditingProjectId(null);
    setProjectTitle("");
    setProjectImageUrl("");
    setProjectAlt("");
    setProjectTags("");
    setProjectDescription("");
    setProjectSortOrder(String(initialProjects.length + 1));
    setProjectContain(false);
  }

  function startEditProject(item: AdminProjectRow) {
    setEditingProjectId(item.id);
    setProjectTitle(item.title);
    setProjectImageUrl(item.image_url);
    setProjectAlt(item.alt);
    setProjectTags(item.tags.join(", "));
    setProjectDescription(item.description);
    setProjectSortOrder(String(item.sort_order));
    setProjectContain(item.contain);
    setStatus(null);
  }

  function resetExperienceForm() {
    setEditingExpId(null);
    setExpTitle("");
    setExpOrg("");
    setExpPeriod("");
    setExpDescription("");
    setExpHighlights("");
    setExpSortOrder(String(initialExperiences.length + 1));
  }

  function startEditExperience(item: AdminExperienceRow) {
    setEditingExpId(item.id);
    setExpTitle(item.title);
    setExpOrg(item.org);
    setExpPeriod(item.period ?? "");
    setExpDescription(item.description ?? "");
    setExpHighlights(item.highlights.join("\n"));
    setExpSortOrder(String(item.sort_order));
    setStatus(null);
  }

  async function uploadToStorage(folder: string, file: File): Promise<string> {
    const supabase = createSupabaseBrowserClient();
    const path = `${folder}/${Date.now()}-${sanitizeFilename(file.name)}`;

    const { error: uploadError } = await supabase.storage
      .from("portfolio")
      .upload(path, file, {
        cacheControl: "3600",
        upsert: false,
      });

    if (uploadError) {
      throw new Error(uploadError.message);
    }

    const {
      data: { publicUrl },
    } = supabase.storage.from("portfolio").getPublicUrl(path);

    return publicUrl;
  }

  async function handleProjectImageUpload(file: File | undefined) {
    if (!file) return;
    setUploadingImage(true);
    setStatus(null);
    try {
      const publicUrl = await uploadToStorage("projects", file);
      setProjectImageUrl(publicUrl);
      if (!projectAlt) {
        setProjectAlt(projectTitle || file.name.replace(/\.[^.]+$/, ""));
      }
      setStatus({
        type: "success",
        message: "Gambar project berhasil diupload ke Supabase Storage.",
      });
    } catch (err) {
      setStatus({
        type: "error",
        message: err instanceof Error ? err.message : "Gagal upload gambar.",
      });
    } finally {
      setUploadingImage(false);
    }
  }

  async function handleProjectSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setStatus(null);
    try {
      await upsertProjectAction({
        id: editingProjectId ?? undefined,
        title: projectTitle,
        image_url: projectImageUrl,
        alt: projectAlt || projectTitle,
        tags: projectTags
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        description: projectDescription,
        contain: projectContain,
        sort_order: Number(projectSortOrder) || 0,
      });
      setStatus({
        type: "success",
        message: editingProjectId
          ? "Project berhasil diperbarui."
          : "Project baru berhasil ditambahkan.",
      });
      resetProjectForm();
      router.refresh();
    } catch (err) {
      setStatus({
        type: "error",
        message: err instanceof Error ? err.message : "Gagal menyimpan project.",
      });
    } finally {
      setBusy(false);
    }
  }

  async function handleDeleteProject(id: string, title: string) {
    if (!window.confirm(`Hapus project "${title}"?`)) return;
    setBusy(true);
    setStatus(null);
    try {
      await deleteProjectAction(id);
      if (editingProjectId === id) {
        resetProjectForm();
      }
      setStatus({ type: "success", message: `Project "${title}" dihapus.` });
      router.refresh();
    } catch (err) {
      setStatus({
        type: "error",
        message: err instanceof Error ? err.message : "Gagal menghapus project.",
      });
    } finally {
      setBusy(false);
    }
  }

  async function handleExperienceSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setStatus(null);
    try {
      await upsertExperienceAction({
        id: editingExpId ?? undefined,
        title: expTitle,
        org: expOrg,
        period: expPeriod,
        description: expDescription,
        highlights: expHighlights
          .split("\n")
          .map((line) => line.trim())
          .filter(Boolean),
        sort_order: Number(expSortOrder) || 0,
      });
      setStatus({
        type: "success",
        message: editingExpId
          ? "Experience berhasil diperbarui."
          : "Experience baru berhasil ditambahkan.",
      });
      resetExperienceForm();
      router.refresh();
    } catch (err) {
      setStatus({
        type: "error",
        message:
          err instanceof Error ? err.message : "Gagal menyimpan experience.",
      });
    } finally {
      setBusy(false);
    }
  }

  async function handleDeleteExperience(id: string, title: string) {
    if (!window.confirm(`Hapus experience "${title}"?`)) return;
    setBusy(true);
    setStatus(null);
    try {
      await deleteExperienceAction(id);
      if (editingExpId === id) {
        resetExperienceForm();
      }
      setStatus({ type: "success", message: `Experience "${title}" dihapus.` });
      router.refresh();
    } catch (err) {
      setStatus({
        type: "error",
        message:
          err instanceof Error ? err.message : "Gagal menghapus experience.",
      });
    } finally {
      setBusy(false);
    }
  }

  async function handleCvUpload(file: File | undefined) {
    if (!file) return;
    setUploadingCv(true);
    setStatus(null);
    try {
      const publicUrl = await uploadToStorage("cv", file);
      await updateCvUrlAction(publicUrl);
      setCvUrlInput(publicUrl);
      setStatus({
        type: "success",
        message: "CV baru berhasil diupload dan diaktifkan di portfolio.",
      });
      router.refresh();
    } catch (err) {
      setStatus({
        type: "error",
        message: err instanceof Error ? err.message : "Gagal upload CV.",
      });
    } finally {
      setUploadingCv(false);
    }
  }

  async function handleCvUrlSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setStatus(null);
    try {
      await updateCvUrlAction(cvUrlInput);
      setStatus({
        type: "success",
        message: "URL CV berhasil diperbarui.",
      });
      router.refresh();
    } catch (err) {
      setStatus({
        type: "error",
        message: err instanceof Error ? err.message : "Gagal update URL CV.",
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen bg-background px-6 py-10 text-on-background">
      <div className="mx-auto max-w-5xl">
        {/* Top bar */}
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-outline-variant pb-6">
          <div>
            <p className="font-code-sm text-xs uppercase tracking-[0.16em] text-on-surface-variant">
              Portfolio CMS · {userEmail}
            </p>
            <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-on-surface">
              Admin Dashboard
            </h1>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              className="rounded-full border border-outline-variant px-4 py-1.5 text-xs font-medium text-on-surface-variant transition-colors hover:border-on-surface hover:text-on-surface"
            >
              View Portfolio
            </Link>
            <ThemeToggle className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-outline-variant text-on-surface-variant transition-colors hover:border-on-surface hover:text-on-surface" />
            <form action={signOutAction}>
              <button
                type="submit"
                className="cursor-pointer rounded-full border border-on-surface px-4 py-1.5 text-xs font-semibold text-on-surface transition-colors hover:bg-on-surface hover:text-background"
              >
                Sign Out
              </button>
            </form>
          </div>
        </header>

        {/* Tabs */}
        <nav
          aria-label="Admin sections"
          className="mt-6 flex flex-wrap gap-2 border-b border-outline-variant pb-4"
        >
          {(
            [
              { key: "projects", label: `Projects (${initialProjects.length})` },
              {
                key: "experience",
                label: `Experience (${initialExperiences.length})`,
              },
              { key: "cv", label: "CV & File" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => {
                setActiveTab(tab.key);
                setStatus(null);
              }}
              className={`cursor-pointer rounded-full px-4 py-2 text-xs font-semibold tracking-wide transition-colors ${
                activeTab === tab.key
                  ? "bg-on-surface text-background"
                  : "border border-outline-variant text-on-surface-variant hover:border-on-surface hover:text-on-surface"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        {/* Status banner */}
        {status && (
          <div
            role="status"
            className={`mt-6 rounded-xl border px-4 py-3 text-sm ${
              status.type === "success"
                ? "border-on-surface/30 bg-surface text-on-surface"
                : "border-error/40 bg-error/10 text-error"
            }`}
          >
            {status.message}
          </div>
        )}

        {/* Projects Tab */}
        {activeTab === "projects" && (
          <section className="mt-8 grid gap-8 lg:grid-cols-[1.05fr_1fr]">
            <form
              onSubmit={handleProjectSubmit}
              className="space-y-4 rounded-2xl border border-outline-variant bg-surface p-6"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold text-on-surface">
                  {editingProjectId ? "Edit Project" : "Add Project"}
                </h2>
                {editingProjectId && (
                  <button
                    type="button"
                    onClick={resetProjectForm}
                    className="cursor-pointer text-xs font-medium text-on-surface-variant underline hover:text-on-surface"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium uppercase tracking-[0.12em] text-on-surface-variant">
                  Title
                </label>
                <input
                  type="text"
                  required
                  value={projectTitle}
                  onChange={(e) => setProjectTitle(e.target.value)}
                  placeholder="EarthCare"
                  className="w-full rounded-xl border border-outline-variant bg-background px-3.5 py-2 text-sm text-on-surface outline-none focus:border-on-surface"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium uppercase tracking-[0.12em] text-on-surface-variant">
                  Upload Image (Supabase Storage)
                </label>
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploadingImage}
                  onChange={(e) => handleProjectImageUpload(e.target.files?.[0])}
                  className="block w-full text-xs text-on-surface-variant file:mr-3 file:cursor-pointer file:rounded-full file:border file:border-outline-variant file:bg-background file:px-3.5 file:py-1.5 file:text-xs file:font-medium file:text-on-surface hover:file:border-on-surface"
                />
                {uploadingImage && (
                  <p className="mt-1 text-xs text-on-surface-variant">
                    Uploading image...
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium uppercase tracking-[0.12em] text-on-surface-variant">
                  Image URL
                </label>
                <input
                  type="text"
                  required
                  value={projectImageUrl}
                  onChange={(e) => setProjectImageUrl(e.target.value)}
                  placeholder="https://... atau /images/EarthCare.webp"
                  className="w-full rounded-xl border border-outline-variant bg-background px-3.5 py-2 text-sm text-on-surface outline-none focus:border-on-surface"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium uppercase tracking-[0.12em] text-on-surface-variant">
                    Tags (pisahkan koma)
                  </label>
                  <input
                    type="text"
                    value={projectTags}
                    onChange={(e) => setProjectTags(e.target.value)}
                    placeholder="Web, Next.js, Supabase"
                    className="w-full rounded-xl border border-outline-variant bg-background px-3.5 py-2 text-sm text-on-surface outline-none focus:border-on-surface"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium uppercase tracking-[0.12em] text-on-surface-variant">
                    Sort Order
                  </label>
                  <input
                    type="number"
                    value={projectSortOrder}
                    onChange={(e) => setProjectSortOrder(e.target.value)}
                    className="w-full rounded-xl border border-outline-variant bg-background px-3.5 py-2 text-sm text-on-surface outline-none focus:border-on-surface"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium uppercase tracking-[0.12em] text-on-surface-variant">
                  Alt Text
                </label>
                <input
                  type="text"
                  value={projectAlt}
                  onChange={(e) => setProjectAlt(e.target.value)}
                  placeholder="EarthCare Mobile App"
                  className="w-full rounded-xl border border-outline-variant bg-background px-3.5 py-2 text-sm text-on-surface outline-none focus:border-on-surface"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium uppercase tracking-[0.12em] text-on-surface-variant">
                  Description
                </label>
                <textarea
                  required
                  rows={4}
                  value={projectDescription}
                  onChange={(e) => setProjectDescription(e.target.value)}
                  placeholder="Jelaskan arsitektur, peran Anda, dan hasil project..."
                  className="w-full rounded-xl border border-outline-variant bg-background px-3.5 py-2 text-sm text-on-surface outline-none focus:border-on-surface"
                />
              </div>

              <label className="flex cursor-pointer items-start gap-2.5 text-xs text-on-surface-variant">
                <input
                  type="checkbox"
                  checked={projectContain}
                  onChange={(e) => setProjectContain(e.target.checked)}
                  className="mt-0.5 h-4 w-4 shrink-0 accent-on-surface"
                />
                <span>
                  <span className="block font-medium text-on-surface">
                    Tampilkan gambar utuh tanpa terpotong
                  </span>
                  <span className="block text-[11px] leading-relaxed text-on-surface-variant">
                    Aktifkan untuk mockup/screenshot portrait agar tidak ter-crop.
                    Biarkan mati jika ingin gambar mengisi penuh kotak kartu.
                  </span>
                </span>
              </label>

              <button
                type="submit"
                disabled={busy || uploadingImage}
                className="w-full cursor-pointer rounded-full bg-on-surface px-5 py-2.5 text-sm font-semibold text-background transition-opacity hover:opacity-90 disabled:opacity-50"
              >
                {busy
                  ? "Saving..."
                  : editingProjectId
                    ? "Update Project"
                    : "Save Project"}
              </button>
            </form>

            <div className="space-y-3">
              <h2 className="font-display text-xl font-bold text-on-surface">
                Saved Projects
              </h2>
              {initialProjects.length === 0 ? (
                <p className="rounded-2xl border border-outline-variant bg-surface p-6 text-sm text-on-surface-variant">
                  Belum ada project di database.
                </p>
              ) : (
                initialProjects.map((project) => (
                  <article
                    key={project.id}
                    className="rounded-2xl border border-outline-variant bg-surface p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-code-sm text-[11px] text-on-surface-variant">
                          Order #{project.sort_order}
                        </p>
                        <h3 className="font-display text-lg font-bold text-on-surface">
                          {project.title}
                        </h3>
                        <p className="mt-1 text-xs text-on-surface-variant">
                          {project.tags.join(" · ")}
                        </p>
                      </div>

                      <div className="flex shrink-0 gap-2">
                        <button
                          type="button"
                          onClick={() => startEditProject(project)}
                          className="cursor-pointer rounded-full border border-outline-variant px-3 py-1 text-xs font-medium text-on-surface hover:border-on-surface"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleDeleteProject(project.id, project.title)
                          }
                          className="cursor-pointer rounded-full border border-error/40 px-3 py-1 text-xs font-medium text-error hover:bg-error hover:text-on-error"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-on-surface-variant">
                      {project.description}
                    </p>
                  </article>
                ))
              )}
            </div>
          </section>
        )}

        {/* Experience Tab */}
        {activeTab === "experience" && (
          <section className="mt-8 grid gap-8 lg:grid-cols-[1.05fr_1fr]">
            <form
              onSubmit={handleExperienceSubmit}
              className="space-y-4 rounded-2xl border border-outline-variant bg-surface p-6"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold text-on-surface">
                  {editingExpId ? "Edit Experience" : "Add Experience"}
                </h2>
                {editingExpId && (
                  <button
                    type="button"
                    onClick={resetExperienceForm}
                    className="cursor-pointer text-xs font-medium text-on-surface-variant underline hover:text-on-surface"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium uppercase tracking-[0.12em] text-on-surface-variant">
                  Role / Title
                </label>
                <input
                  type="text"
                  required
                  value={expTitle}
                  onChange={(e) => setExpTitle(e.target.value)}
                  placeholder="Full Stack Developer (Internship)"
                  className="w-full rounded-xl border border-outline-variant bg-background px-3.5 py-2 text-sm text-on-surface outline-none focus:border-on-surface"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium uppercase tracking-[0.12em] text-on-surface-variant">
                    Organization
                  </label>
                  <input
                    type="text"
                    required
                    value={expOrg}
                    onChange={(e) => setExpOrg(e.target.value)}
                    placeholder="PT Sieto Utama"
                    className="w-full rounded-xl border border-outline-variant bg-background px-3.5 py-2 text-sm text-on-surface outline-none focus:border-on-surface"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium uppercase tracking-[0.12em] text-on-surface-variant">
                    Sort Order
                  </label>
                  <input
                    type="number"
                    value={expSortOrder}
                    onChange={(e) => setExpSortOrder(e.target.value)}
                    className="w-full rounded-xl border border-outline-variant bg-background px-3.5 py-2 text-sm text-on-surface outline-none focus:border-on-surface"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium uppercase tracking-[0.12em] text-on-surface-variant">
                  Period &amp; Location
                </label>
                <input
                  type="text"
                  value={expPeriod}
                  onChange={(e) => setExpPeriod(e.target.value)}
                  placeholder="Aug 2026 – Present · Surabaya, East Java"
                  className="w-full rounded-xl border border-outline-variant bg-background px-3.5 py-2 text-sm text-on-surface outline-none focus:border-on-surface"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium uppercase tracking-[0.12em] text-on-surface-variant">
                  Summary Description (Optional)
                </label>
                <textarea
                  rows={2}
                  value={expDescription}
                  onChange={(e) => setExpDescription(e.target.value)}
                  className="w-full rounded-xl border border-outline-variant bg-background px-3.5 py-2 text-sm text-on-surface outline-none focus:border-on-surface"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium uppercase tracking-[0.12em] text-on-surface-variant">
                  Highlights (1 baris = 1 poin)
                </label>
                <textarea
                  rows={5}
                  value={expHighlights}
                  onChange={(e) => setExpHighlights(e.target.value)}
                  placeholder={
                    "Developed end-to-end web features...\nIntegrated RESTful APIs..."
                  }
                  className="w-full rounded-xl border border-outline-variant bg-background px-3.5 py-2 text-sm text-on-surface outline-none focus:border-on-surface"
                />
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full cursor-pointer rounded-full bg-on-surface px-5 py-2.5 text-sm font-semibold text-background transition-opacity hover:opacity-90 disabled:opacity-50"
              >
                {busy
                  ? "Saving..."
                  : editingExpId
                    ? "Update Experience"
                    : "Save Experience"}
              </button>
            </form>

            <div className="space-y-3">
              <h2 className="font-display text-xl font-bold text-on-surface">
                Saved Experiences
              </h2>
              {initialExperiences.length === 0 ? (
                <p className="rounded-2xl border border-outline-variant bg-surface p-6 text-sm text-on-surface-variant">
                  Belum ada experience di database.
                </p>
              ) : (
                initialExperiences.map((exp) => (
                  <article
                    key={exp.id}
                    className="rounded-2xl border border-outline-variant bg-surface p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-code-sm text-[11px] text-on-surface-variant">
                          Order #{exp.sort_order}
                        </p>
                        <h3 className="font-display text-lg font-bold text-on-surface">
                          {exp.title}
                        </h3>
                        <p className="text-xs font-semibold uppercase tracking-[0.1em] text-on-surface-variant">
                          {exp.org}
                        </p>
                        {exp.period && (
                          <p className="mt-0.5 text-xs text-on-surface-variant">
                            {exp.period}
                          </p>
                        )}
                      </div>

                      <div className="flex shrink-0 gap-2">
                        <button
                          type="button"
                          onClick={() => startEditExperience(exp)}
                          className="cursor-pointer rounded-full border border-outline-variant px-3 py-1 text-xs font-medium text-on-surface hover:border-on-surface"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleDeleteExperience(exp.id, exp.title)
                          }
                          className="cursor-pointer rounded-full border border-error/40 px-3 py-1 text-xs font-medium text-error hover:bg-error hover:text-on-error"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </article>
                ))
              )}
            </div>
          </section>
        )}

        {/* CV Tab */}
        {activeTab === "cv" && (
          <section className="mt-8 max-w-2xl space-y-6 rounded-2xl border border-outline-variant bg-surface p-6">
            <div>
              <h2 className="font-display text-xl font-bold text-on-surface">
                Update CV (PDF)
              </h2>
              <p className="mt-1 text-sm text-on-surface-variant">
                Upload file PDF baru ke Supabase Storage bucket{" "}
                <code>portfolio</code> atau ubah URL CV secara manual.
              </p>
            </div>

            <div className="rounded-xl border border-outline-variant bg-background p-4">
              <p className="text-xs font-medium uppercase tracking-[0.12em] text-on-surface-variant">
                Active CV Link
              </p>
              <a
                href={cvUrlInput}
                target="_blank"
                rel="noreferrer"
                className="mt-1 block break-all text-sm font-medium text-on-surface underline"
              >
                {cvUrlInput}
              </a>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium uppercase tracking-[0.12em] text-on-surface-variant">
                Upload PDF Baru
              </label>
              <input
                type="file"
                accept="application/pdf,.pdf"
                disabled={uploadingCv}
                onChange={(e) => handleCvUpload(e.target.files?.[0])}
                className="block w-full text-xs text-on-surface-variant file:mr-3 file:cursor-pointer file:rounded-full file:border file:border-outline-variant file:bg-background file:px-4 file:py-2 file:text-xs file:font-semibold file:text-on-surface hover:file:border-on-surface"
              />
              {uploadingCv && (
                <p className="mt-2 text-xs text-on-surface-variant">
                  Mengupload CV ke Supabase Storage...
                </p>
              )}
            </div>

            <form onSubmit={handleCvUrlSave} className="space-y-3">
              <div>
                <label className="mb-1.5 block text-xs font-medium uppercase tracking-[0.12em] text-on-surface-variant">
                  Atau Set URL CV Manual
                </label>
                <input
                  type="text"
                  required
                  value={cvUrlInput}
                  onChange={(e) => setCvUrlInput(e.target.value)}
                  className="w-full rounded-xl border border-outline-variant bg-background px-3.5 py-2 text-sm text-on-surface outline-none focus:border-on-surface"
                />
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="submit"
                  disabled={busy || uploadingCv}
                  className="cursor-pointer rounded-full bg-on-surface px-5 py-2 text-xs font-semibold text-background transition-opacity hover:opacity-90 disabled:opacity-50"
                >
                  {busy ? "Saving..." : "Save CV URL"}
                </button>
                <button
                  type="button"
                  onClick={() => setCvUrlInput(CV_URL)}
                  className="cursor-pointer rounded-full border border-outline-variant px-4 py-2 text-xs font-medium text-on-surface-variant hover:border-on-surface hover:text-on-surface"
                >
                  Reset ke Default
                </button>
              </div>
            </form>
          </section>
        )}
      </div>
    </main>
  );
}
