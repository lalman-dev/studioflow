import { NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const requestSchema = z.object({
  releaseId: z.string().uuid().optional(),
  topic: z.string().trim().max(300).optional(),
  objective: z
    .enum(["full_campaign", "youtube", "social", "thumbnail"])
    .default("full_campaign"),
  tone: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .default("cinematic, distinctive and authentic"),
  audience: z.string().trim().max(240).optional().default(""),
  notes: z.string().trim().max(1200).optional().default(""),
}).refine((input) => input.releaseId || input.topic, {
  message: "Choose a release or type a topic.",
});

const outputSchema = z.object({
  campaignAngle: z.string(),
  titles: z.array(z.string()).min(3).max(8),
  description: z.string(),
  keywords: z.array(z.string()).max(20),
  hashtags: z.array(z.string()).max(20),
  thumbnailConcepts: z
    .array(
      z.object({
        title: z.string(),
        visualDirection: z.string(),
        overlayText: z.string(),
      }),
    )
    .min(2)
    .max(5),
  socialCaptions: z
    .array(z.object({ platform: z.string(), caption: z.string() }))
    .max(5),
});

export async function POST(request: Request) {
  try {
    const supabase = await createSupabaseServerClient();
    const { data: auth, error: authError } = await supabase.auth.getClaims();
    if (authError || !auth?.claims?.sub)
      return NextResponse.json(
        { success: false, message: "Unauthorized." },
        { status: 401 },
      );

    const parsed = requestSchema.safeParse(await request.json());
    if (!parsed.success)
      return NextResponse.json(
        {
          success: false,
          message: parsed.error.issues[0]?.message ?? "Invalid request.",
        },
        { status: 400 },
      );

    let context = `Topic: ${parsed.data.topic}. Only this topic is known. Do not invent a title credit, artist, studio or release date.`;
    if (parsed.data.releaseId) {
      const { data: release, error: releaseError } = await supabase
        .from("releases")
        .select("id,title,artist,studio,release_type,description,release_date")
        .eq("id", parsed.data.releaseId)
        .maybeSingle();
      if (releaseError) throw releaseError;
      if (!release)
        return NextResponse.json(
          { success: false, message: "Release not found." },
          { status: 404 },
        );
      context = `Title: ${release.title}; Artist: ${release.artist}; Studio: ${release.studio ?? "Not specified"}; Type: ${release.release_type}; Description: ${release.description ?? "Not provided"}; Release date: ${release.release_date ?? "Not scheduled"}.`;
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey)
      return NextResponse.json(
        {
          success: false,
          code: "AI_NOT_CONFIGURED",
          message:
            "AI generation is not configured. Add GEMINI_API_KEY to your server environment.",
        },
        { status: 503 },
      );

    const prompt = `You are the creative strategist for STUDIOFLOW, a premium creative release workspace. Create specific, useful marketing assets and return JSON only matching this schema: {campaignAngle:string,titles:string[],description:string,keywords:string[],hashtags:string[],thumbnailConcepts:{title:string,visualDirection:string,overlayText:string}[],socialCaptions:{platform:string,caption:string}[]}.

FACTUAL ACCURACY RULES (critical): Use only facts explicitly present in the release context or additional direction. Never claim the release is out, available now, streaming, distributed, premiered, sold, or published unless that exact fact is explicitly provided. Never invent streaming platforms, URLs, handles, dates, production details, credits, collaborators, awards, audience response, achievements, or company relationships. Do not say STUDIOFLOW produced, streamed, mixed, mastered, distributed, or released the work; STUDIOFLOW is the workspace, not necessarily the creator or distributor. If a link or handle is missing, omit the call-to-action or use a clearly labelled placeholder such as [Add streaming link] or [Add social handle]. Treat a missing release date as unscheduled, not as evidence that the release is available now. Do not turn suggestions or creative concepts into factual claims.

Release context: ${context}
Objective: ${parsed.data.objective}. Tone: ${parsed.data.tone}. Target audience: ${parsed.data.audience || "Infer cautiously from provided context"}. Additional direction: ${parsed.data.notes || "None"}.
Provide 5 distinct titles, a polished YouTube-ready description, 12-18 relevant keywords, 8-12 hashtags, 3 thumbnail concepts and 3 platform-specific social captions. Keep copy specific to the supplied context; avoid generic hype, unsupported claims and repetitive wording.`;

    const requestBody = {
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: {
        responseMimeType: "application/json",
        temperature: 0.8,
      },
    };

    // Retry only temporary provider failures. Do not repeat invalid requests or
    // authentication failures, and keep the total wait bounded.
    let aiResponse: Response | undefined;
    let aiPayload: unknown;
    const retryableStatuses = new Set([429, 500, 502, 503, 504]);

    for (let attempt = 0; attempt < 3; attempt += 1) {
      aiResponse = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(requestBody),
          cache: "no-store",
        },
      );

      aiPayload = await aiResponse.json().catch(() => null);
      if (aiResponse.ok || !retryableStatuses.has(aiResponse.status)) break;

      if (attempt < 2) {
        const retryAfter = Number(aiResponse.headers.get("retry-after"));
        const waitMs = Number.isFinite(retryAfter) && retryAfter > 0
          ? Math.min(retryAfter * 1000, 5000)
          : 1000 * 2 ** attempt;
        await new Promise((resolve) => setTimeout(resolve, waitMs));
      }
    }

    if (!aiResponse?.ok) {
      console.error("Gemini generation failed:", {
        status: aiResponse?.status,
        payload: aiPayload,
      });
      const isBusy = aiResponse?.status === 429 || aiResponse?.status === 503 || aiResponse?.status === 504;
      return NextResponse.json(
        {
          success: false,
          code: isBusy ? "AI_TEMPORARILY_UNAVAILABLE" : "AI_PROVIDER_ERROR",
          message: isBusy
            ? "Gemini is temporarily busy. Please wait a moment and try again."
            : "Gemini could not complete this request. Please try again later.",
        },
        { status: isBusy ? 503 : 502 },
      );
    }
    const candidateText = (
      aiPayload as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      }
    ).candidates?.[0]?.content?.parts
      ?.map((part) => part.text ?? "")
      .join("");
    if (!candidateText)
      return NextResponse.json(
        {
          success: false,
          message:
            "The AI provider returned an empty response. Please try again.",
        },
        { status: 502 },
      );
    let json: unknown;
    try {
      json = JSON.parse(candidateText);
    } catch {
      return NextResponse.json(
        {
          success: false,
          message: "The AI response could not be read. Please try again.",
        },
        { status: 502 },
      );
    }
    const result = outputSchema.safeParse(json);
    if (!result.success) {
      console.error("Invalid Gemini response:", result.error.issues);
      return NextResponse.json(
        {
          success: false,
          message:
            "The AI response did not match the expected content format. Please try again.",
        },
        { status: 502 },
      );
    }
    return NextResponse.json({ success: true, data: result.data });
  } catch (error) {
    console.error("POST /api/ideas/generate:", error);
    return NextResponse.json(
      { success: false, message: "Unable to generate ideas right now." },
      { status: 500 },
    );
  }
}
