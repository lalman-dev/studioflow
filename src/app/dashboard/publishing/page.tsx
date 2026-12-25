import { connection } from "next/server";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import PublishingWorkspace from "@/components/publishing/publishing-workspace";

export const instant = false;

export default async function Page() {
  await connection();
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.getClaims();
  if (error || !data?.claims) redirect("/login");
  return <PublishingWorkspace />;
}
