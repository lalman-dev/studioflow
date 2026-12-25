import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { releaseSchema } from "@/lib/releases/schema";

export async function GET() {
  try {
    const supabase = await createSupabaseServerClient();

    const { data: claims, error: authError } = await supabase.auth.getClaims();

    if (authError || !claims?.claims) {
      return NextResponse.json(
        { success: false, message: "Unauthorized." },
        { status: 401 },
      );
    }

    const { data, error } = await supabase
      .from("releases")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      throw error;
    }

    return NextResponse.json({
      success: true,
      data: data ?? [],
    });
  } catch (error) {
    console.error("GET /api/releases:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to retrieve releases.",
      },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createSupabaseServerClient();

    const { data: claims, error: authError } = await supabase.auth.getClaims();

    if (authError || !claims?.claims) {
      return NextResponse.json(
        { success: false, message: "Unauthorized." },
        { status: 401 },
      );
    }

    const body: unknown = await request.json();
    const validatedInput = releaseSchema.parse(body);

    const { data, error } = await supabase
      .from("releases")
      .insert({
        ...validatedInput,
        owner_id: claims.claims.sub,
      })
      .select("*")
      .single();

    if (error) {
      throw error;
    }

    return NextResponse.json({ success: true, data }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.name === "ZodError") {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: 400 },
      );
    }

    console.error("POST /api/releases:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to create release.",
      },
      { status: 500 },
    );
  }
}
