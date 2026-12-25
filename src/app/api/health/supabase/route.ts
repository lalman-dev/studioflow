import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase/client";

export async function GET() {
  const { error } = await supabase.from("releases").select("id").limit(1);

  if (error) {
    console.error("Supabase connection error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Supabase connection failed",
        error: error.message,
      },
      { status: 500 },
    );
  }

  return NextResponse.json({
    success: true,
    message: "STUDIOFLOW connected to Supabase successfully.",
  });
}
