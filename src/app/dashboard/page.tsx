import { connection } from "next/server";
import { redirect } from "next/navigation";
import DashboardOverview from "@/components/workspace/dashboard-overview";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const instant = false;

export default async function DashboardPage() {
  await connection();

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.getClaims();

  if (error || !data?.claims) {
    redirect("/login");
  }

  return <DashboardOverview />;
}
