"use client";

import { useMemo, useState } from "react";
import { Copy, Lightbulb, LoaderCircle, Save, Sparkles, WandSparkles } from "lucide-react";
import Link from "next/link";
import FadeIn from "@/components/fade-in";
import { useReleases } from "@/hooks/use-releases";
import WorkspaceNavigation from "@/components/workspace/workspace-navigation";

type Objective = "full_campaign" | "youtube" | "social" | "thumbnail";
interface IdeaResult {
  campaignAngle: string;
  titles: string[];
  description: string;
  keywords: string[];
  hashtags: string[];
  thumbnailConcepts: { title: string; visualDirection: string; overlayText: string }[];
  socialCaptions: { platform: string; caption: string }[];
}

const objectives: { value: Objective; label: string; description: string }[] = [
  { value: "full_campaign", label: "Full campaign", description: "Build a complete set of release marketing assets." },
  { value: "youtube", label: "YouTube focus", description: "Prioritize titles, description and search discovery." },
  { value: "social", label: "Social content", description: "Create platform-ready captions and campaign language." },
  { value: "thumbnail", label: "Thumbnail direction", description: "Explore visual concepts and compelling overlay text." },
];

function CopyButton({ value, label = "Copy" }: { value: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  return <button type="button" onClick={() => { void navigator.clipboard.writeText(value).then(() => { setCopied(true); window.setTimeout(() => setCopied(false), 1400); }); }} className="inline-flex items-center gap-1.5 text-[11px] text-[#8d7759] hover:text-[#211b17]"><Copy size={13} />{copied ? "Copied" : label}</button>;
}

export default function IdeaMachine() {
  const { releases, loading, error: releasesError } = useReleases();
  const [releaseId, setReleaseId] = useState("");
  const [topic, setTopic] = useState("");
  const [objective, setObjective] = useState<Objective>("full_campaign");
  const [tone, setTone] = useState("Cinematic, distinctive and authentic");
  const [audience, setAudience] = useState("");
  const [notes, setNotes] = useState("");
  const [result, setResult] = useState<IdeaResult | null>(null);
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const selectedRelease = useMemo(() => releases.find((release) => release.id === releaseId), [releases, releaseId]);

  async function generate() {
    if (!releaseId && !topic.trim()) { setMessage("Type a topic or choose a release first."); return; }
    setGenerating(true); setMessage(null); setSaveError(null); setResult(null);
    try {
      const response = await fetch("/api/ideas/generate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ releaseId: releaseId || undefined, topic: releaseId ? undefined : topic.trim(), objective, tone, audience, notes }) });
      const payload = await response.json();
      if (!response.ok || !payload.success) throw new Error(payload.message ?? "Generation failed.");
      setResult(payload.data as IdeaResult);
    } catch (err) { setMessage(err instanceof Error ? err.message : "Unable to generate ideas."); }
    finally { setGenerating(false); }
  }

  async function saveToRelease() {
    if (!selectedRelease || !result) return;
    setSaving(true); setSaveError(null); setMessage(null);
    try {
      const existing = selectedRelease.marketing_content ?? {};
      const nextContent = { ...existing, idea_machine: { ...result, objective, tone, generated_at: new Date().toISOString() } };
      const response = await fetch(`/api/releases/${selectedRelease.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ marketing_content: nextContent }) });
      const payload = await response.json();
      if (!response.ok || !payload.success) throw new Error(payload.message ?? "Unable to save content.");
      setMessage("Generated content saved to this release.");
    } catch (err) { setSaveError(err instanceof Error ? err.message : "Unable to save content."); }
    finally { setSaving(false); }
  }

  return <main className="min-h-screen bg-[#f5f1e8] md:flex"><WorkspaceNavigation /><section className="min-w-0 flex-1 px-5 py-6 md:px-9 md:py-9 lg:px-12">
    <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[#d8cebf] pb-6"><div><p className="eyebrow text-[#a58a61]">Workspace / Creative development</p><h1 className="display-font mt-3 text-4xl tracking-tight text-[#211b17] md:text-5xl">Idea Machine<span className="text-[#a58a61]">.</span></h1><p className="mt-3 max-w-xl text-sm leading-6 text-[#82786d]">Shape a release into a thoughtful campaign. Generate titles, discovery assets and creative direction from the context of your project.</p></div><div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.16em] text-[#8d7759]"><Sparkles size={15}/> AI creative studio</div></header>

    <div className="mt-7 grid gap-7 xl:grid-cols-[minmax(300px,0.78fr)_minmax(0,1.22fr)]">
      <section className="h-fit border border-[#d8cebf] bg-[#eee8dc] p-5 md:p-6"><div className="flex items-center gap-2"><WandSparkles size={17} className="text-[#a58a61]"/><p className="eyebrow text-[#82786d]">Generation brief</p></div>
        <label className="mt-6 block text-xs font-medium text-[#362b24]" htmlFor="idea-release">Release</label>
        <select id="idea-release" value={releaseId} onChange={(e) => { setReleaseId(e.target.value); setResult(null); }} disabled={loading} className="mt-2 w-full border border-[#d8cebf] bg-[#f8f5ee] px-3 py-3 text-sm text-[#211b17] outline-none focus:border-[#a58a61]"><option value="">{loading ? "Loading releases..." : "No release, use a topic"}</option>{releases.map((release) => <option key={release.id} value={release.id}>{release.title} — {release.artist}</option>)}</select>
        {releasesError && <p className="mt-2 text-xs text-[#9b5142]">{releasesError}</p>}
        {selectedRelease && <div className="mt-3 border-l-2 border-[#a58a61] pl-3"><p className="text-xs font-medium text-[#362b24]">{selectedRelease.title}</p><p className="mt-1 text-[11px] text-[#82786d]">{selectedRelease.artist} · {selectedRelease.release_type.replaceAll("_", " ")}</p></div>}
        {!releaseId && <><label className="mt-5 block text-xs font-medium text-[#362b24]" htmlFor="idea-topic">Song or film topic</label><textarea id="idea-topic" value={topic} onChange={(e) => setTopic(e.target.value)} maxLength={300} rows={2} placeholder="e.g. a lo-fi song about leaving your hometown" className="mt-2 w-full resize-y border border-[#d8cebf] bg-[#f8f5ee] px-3 py-3 text-base outline-none focus:border-[#a58a61] md:text-sm"/></>}
        <label className="mt-6 block text-xs font-medium text-[#362b24]" htmlFor="idea-objective">Creative objective</label><div className="mt-2 space-y-2">{objectives.map((item) => <label key={item.value} className={`flex cursor-pointer gap-3 border p-3 transition ${objective === item.value ? "border-[#a58a61] bg-[#f8f5ee]" : "border-[#d8cebf] bg-transparent hover:bg-[#f3eee4]"}`}><input type="radio" name="objective" value={item.value} checked={objective === item.value} onChange={() => setObjective(item.value)} className="mt-1 accent-[#8d7759]"/><span><span className="block text-xs font-medium text-[#362b24]">{item.label}</span><span className="mt-1 block text-[11px] leading-5 text-[#82786d]">{item.description}</span></span></label>)}</div>
        <label className="mt-5 block text-xs font-medium text-[#362b24]" htmlFor="idea-tone">Creative tone</label><input id="idea-tone" value={tone} onChange={(e) => setTone(e.target.value)} maxLength={80} className="mt-2 w-full border border-[#d8cebf] bg-[#f8f5ee] px-3 py-3 text-sm outline-none focus:border-[#a58a61]"/>
        <label className="mt-5 block text-xs font-medium text-[#362b24]" htmlFor="idea-audience">Target audience <span className="font-normal text-[#a49a8e]">(optional)</span></label><input id="idea-audience" value={audience} onChange={(e) => setAudience(e.target.value)} maxLength={240} placeholder="e.g. independent film and alternative music fans" className="mt-2 w-full border border-[#d8cebf] bg-[#f8f5ee] px-3 py-3 text-sm outline-none focus:border-[#a58a61]"/>
        <label className="mt-5 block text-xs font-medium text-[#362b24]" htmlFor="idea-notes">Additional direction <span className="font-normal text-[#a49a8e]">(optional)</span></label><textarea id="idea-notes" value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={1200} rows={3} placeholder="Campaign references, themes or constraints..." className="mt-2 w-full resize-y border border-[#d8cebf] bg-[#f8f5ee] px-3 py-3 text-sm outline-none focus:border-[#a58a61]"/>
        <button type="button" onClick={() => void generate()} disabled={generating || (!releaseId && !topic.trim())} className="mt-6 flex w-full items-center justify-center gap-2 bg-[#211b17] px-5 py-3.5 text-xs font-medium tracking-wide text-[#f5f1e8] transition hover:bg-[#362b24] disabled:cursor-not-allowed disabled:opacity-50">{generating ? <><LoaderCircle size={15} className="animate-spin"/> Developing ideas...</> : <><Sparkles size={15}/> Generate campaign ideas</>}</button>
        {message && <p role="alert" className="mt-3 border border-[#d8b8a9] bg-[#f7ece7] p-3 text-xs leading-5 text-[#8b4437]">{message}</p>}
        {releases.length === 0 && !loading && <p className="mt-3 text-xs leading-5 text-[#82786d]">To save results, create a release in <Link href="/dashboard/releases" className="underline underline-offset-2">Release Manager</Link>.</p>}
      </section>

      <section className="min-w-0"><div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#d8cebf] pb-4"><div><p className="eyebrow text-[#82786d]">Creative output</p><p className="mt-1 text-xs text-[#a49a8e]">Your generated campaign assets appear here.</p></div>{result && selectedRelease && <button type="button" onClick={() => void saveToRelease()} disabled={saving} className="inline-flex items-center gap-2 border border-[#a58a61] px-4 py-2.5 text-xs font-medium text-[#6f5939] hover:bg-[#eee8dc] disabled:opacity-50">{saving ? <LoaderCircle size={14} className="animate-spin"/> : <Save size={14}/>} Save to release</button>}</div>
        {saveError && <p role="alert" className="mt-4 border border-[#d8b8a9] bg-[#f7ece7] p-3 text-xs text-[#8b4437]">{saveError}</p>}
        {message?.includes("saved") && <p role="status" className="mt-4 border border-[#c7b99f] bg-[#eae2d4] p-3 text-xs text-[#53694b]">{message}</p>}
        {!result && <div className="mt-5 flex min-h-[520px] flex-col items-center justify-center border border-dashed border-[#cfc3b1] bg-[#f8f5ee] px-8 text-center"><span className="flex h-14 w-14 items-center justify-center border border-[#d8cebf] bg-[#eee8dc] text-[#a58a61]"><Lightbulb size={24} strokeWidth={1.3}/></span><h2 className="display-font mt-6 text-2xl text-[#211b17]">A campaign begins with a spark.</h2><p className="mt-3 max-w-sm text-sm leading-6 text-[#82786d]">Type a topic or choose a release, set your creative direction and generate a considered set of marketing assets.</p></div>}
        {result && <FadeIn className="mt-5 space-y-4">
          <article className="border border-[#d8cebf] bg-[#eee8dc] p-5"><p className="eyebrow text-[#a58a61]">Campaign angle</p><p className="display-font mt-3 text-xl leading-8 text-[#211b17]">{result.campaignAngle}</p></article>
          <article className="border border-[#d8cebf] bg-[#f8f5ee] p-5"><div className="flex items-center justify-between gap-3"><p className="eyebrow text-[#82786d]">Title directions</p><CopyButton value={result.titles.map((v, i) => `${i + 1}. ${v}`).join("\n")}/></div><ol className="mt-4 space-y-3">{result.titles.map((title, i) => <li key={`${i}-${title}`} className="flex gap-3 text-sm text-[#362b24]"><span className="text-xs text-[#a58a61]">0{i + 1}</span>{title}</li>)}</ol></article>
          <article className="border border-[#d8cebf] bg-[#f8f5ee] p-5"><div className="flex items-center justify-between"><p className="eyebrow text-[#82786d]">YouTube description</p><CopyButton value={result.description}/></div><p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-[#5f564d]">{result.description}</p></article>
          <article className="border border-[#d8cebf] bg-[#f8f5ee] p-5"><div className="flex items-center justify-between"><p className="eyebrow text-[#82786d]">Search keywords</p><CopyButton value={result.keywords.join(", ")}/></div><div className="mt-4 flex flex-wrap gap-2">{result.keywords.map((word) => <span key={word} className="border border-[#d8cebf] px-2.5 py-1.5 text-[11px] text-[#6f655a]">{word}</span>)}</div></article>
          <article className="border border-[#d8cebf] bg-[#f8f5ee] p-5"><div className="flex items-center justify-between"><p className="eyebrow text-[#82786d]">Hashtags</p><CopyButton value={result.hashtags.join(" ")}/></div><div className="mt-4 flex flex-wrap gap-2">{result.hashtags.map((tag) => <span key={tag} className="text-xs text-[#8d7759]">{tag.startsWith("#") ? tag : `#${tag}`}</span>)}</div></article>
          <article className="border border-[#d8cebf] bg-[#f8f5ee] p-5"><p className="eyebrow text-[#82786d]">Thumbnail concepts</p><div className="mt-4 grid gap-3 md:grid-cols-2">{result.thumbnailConcepts.map((concept, i) => <div key={`${i}-${concept.title}`} className="border border-[#d8cebf] p-4"><p className="text-xs font-medium text-[#362b24]">{concept.title}</p><p className="mt-2 text-xs leading-5 text-[#82786d]">{concept.visualDirection}</p><p className="mt-3 border-l-2 border-[#a58a61] pl-3 text-xs italic text-[#6f5939]">“{concept.overlayText}”</p></div>)}</div></article>
          <article className="border border-[#d8cebf] bg-[#f8f5ee] p-5"><p className="eyebrow text-[#82786d]">Social captions</p><div className="mt-4 space-y-4">{result.socialCaptions.map((caption, i) => <div key={`${i}-${caption.platform}`} className="border-b border-[#e4dbce] pb-4 last:border-0 last:pb-0"><div className="flex items-center justify-between"><p className="text-xs font-medium text-[#362b24]">{caption.platform}</p><CopyButton value={caption.caption}/></div><p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[#6f655a]">{caption.caption}</p></div>)}</div></article>
        </FadeIn>}
      </section>
    </div>
    <footer className="mt-10 border-t border-[#d8cebf] py-5 text-[10px] tracking-wider text-[#82786d]">STUDIOFLOW © 2026 — MADE FOR THE CREATIVE PROCESS.</footer>
  </section></main>;
}
