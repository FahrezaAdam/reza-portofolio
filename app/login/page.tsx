import { redirect } from "next/navigation";
import { LoginForm } from "@/components/login-form";
import {
  isAllowedAdminEmail,
  isSupabaseConfigured,
} from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const configured = isSupabaseConfigured();

  if (configured) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user && isAllowedAdminEmail(user.email)) {
        redirect("/admin");
      }
    }
  }

  return <LoginForm isConfigured={configured} />;
}
