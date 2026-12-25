import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { releaseSchema } from "@/lib/releases/schema";

interface RouteContext {
  params: Promise<{ id: string }>;
}

async function getAuthenticatedClient() {
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase.auth.getClaims();

  if (error || !data?.claims?.sub) {
    return null;
  }

  return supabase;
}

export async function PATCH(request: Request, { params }: RouteContext) {
  try {
    const supabase = await getAuthenticatedClient();

    if (!supabase) {
      return NextResponse.json(
        { success: false, message: "Unauthorized." },
        { status: 401 },
      );
    }

    const { id } = await params;
    const body: unknown = await request.json();

    const validatedInput = releaseSchema.partial().parse(body);

    if (Object.keys(validatedInput).length === 0) {
      return NextResponse.json(
        { success: false, message: "No changes were provided." },
        { status: 400 },
      );
    }

    const { data, error } = await supabase
      .from("releases")
      .update(validatedInput)
      .eq("id", id)
      .select("*")
      .maybeSingle();

    if (error) {
      console.error("PATCH /api/releases/[id]:", error);

      return NextResponse.json(
        { success: false, message: "Unable to update release." },
        { status: 500 },
      );
    }

    if (!data) {
      return NextResponse.json(
        { success: false, message: "Release not found." },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      data,
    });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        {
          success: false,
          message: error.issues[0]?.message ?? "Invalid release data.",
        },
        { status: 400 },
      );
    }

    console.error("PATCH /api/releases/[id]:", error);

    return NextResponse.json(
      { success: false, message: "Unable to process the update." },
      { status: 500 },
    );
  }
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  try {
    const supabase = await getAuthenticatedClient();

    if (!supabase) {
      return NextResponse.json(
        { success: false, message: "Unauthorized." },
        { status: 401 },
      );
    }

    const { id } = await params;

    const { data, error } = await supabase
      .from("releases")
      .delete()
      .eq("id", id)
      .select("id")
      .maybeSingle();

    if (error) {
      console.error("DELETE /api/releases/[id]:", error);

      return NextResponse.json(
        { success: false, message: "Unable to delete release." },
        { status: 500 },
      );
    }

    if (!data) {
      return NextResponse.json(
        { success: false, message: "Release not found." },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      message: "Release deleted successfully.",
    });
  } catch (error) {
    console.error("DELETE /api/releases/[id]:", error);

    return NextResponse.json(
      { success: false, message: "Unable to process the deletion." },
      { status: 500 },
    );
  }
}
