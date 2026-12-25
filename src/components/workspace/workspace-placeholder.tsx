import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Clapperboard, Disc3, Lightbulb } from "lucide-react";
import WorkspaceNavigation from "@/components/workspace/workspace-navigation";

type WorkspaceModule = "releases" | "ideas" | "publishing";

const content: Record<WorkspaceModule, { eyebrow: string; title: string; description: string; detail: string; icon: typeof Disc3 }> = {
  releases: {
    eyebrow: "Workspace / Releases",
    title: "Your release library.",
    description: "A dedicated home for every music, video and film project moving through your studio.",
    detail: "The release library and its management workflows are being brought into this workspace next. Your existing releases remain safely stored.",
    icon: Disc3,
  },
  ideas: {
    eyebrow: "Workspace / Idea Machine",
    title: "Make room for ideas.",
    description: "Develop the language and creative direction around every release, from first concept to campaign-ready copy.",
    detail: "AI-assisted titles, descriptions, keywords, hashtags and thumbnail concepts are planned for this module. Generation is not enabled yet.",
    icon: Lightbulb,
  },
  publishing: {
    eyebrow: "Workspace / Publishing",
    title: "Prepare to be published.",
    description: "Bring release assets and information together before sharing a considered public page with your audience.",
    detail: "Publishing controls, public release pages and preview workflows are the next stage of this module. No release is published from this screen.",
    icon: Clapperboard,
  },
};

export default function WorkspacePlaceholder({ module }: { module: WorkspaceModule }) {
  const item = content[module];
  const Icon = item.icon;

  return (
    <main className="min-h-screen bg-[#f5f1e8] md:flex">
      <WorkspaceNavigation />
      <section className="min-w-0 flex-1 px-5 py-6 md:px-10 md:py-9 lg:px-14">
        <header className="flex items-center justify-between border-b border-[#d8cebf] pb-5">
          <div>
            <p className="eyebrow text-[#82786d]">STUDIOFLOW workspace</p>
            <p className="mt-1 text-sm text-[#362b24]">Creative control, from idea to release.</p>
          </div>
          <Link href="/dashboard" className="inline-flex items-center gap-2 text-xs text-[#82786d] transition hover:text-[#211b17]">
            <ArrowLeft size={14} /> Overview
          </Link>
        </header>

        <div className="mx-auto max-w-3xl py-16 md:py-24">
          <p className="eyebrow text-[#a58a61]">{item.eyebrow}</p>
          <div className="mt-8 flex h-14 w-14 items-center justify-center border border-[#c7b99f] bg-[#eae2d4] text-[#8d7759]">
            <Icon size={25} strokeWidth={1.35} />
          </div>
          <h1 className="display-font mt-7 max-w-2xl text-5xl leading-[1.05] tracking-tight text-[#211b17] md:text-6xl">{item.title}</h1>
          <p className="mt-6 max-w-xl text-base leading-8 text-[#746a60]">{item.description}</p>

          <div className="mt-12 border border-[#d8cebf] bg-[#eee8dc] p-6 md:p-8">
            <p className="eyebrow text-[#8d7759]">In development</p>
            <p className="mt-4 max-w-xl text-sm leading-7 text-[#746a60]">{item.detail}</p>
            <Link href="/dashboard" className="mt-7 inline-flex items-center gap-2 text-xs font-semibold text-[#362b24] transition hover:text-[#8d7759]">
              Return to overview <ArrowUpRight size={14} />
            </Link>
          </div>
        </div>
        <footer className="border-t border-[#d8cebf] py-5 text-[10px] tracking-wider text-[#82786d]">STUDIOFLOW © 2026 — MADE FOR THE CREATIVE PROCESS.</footer>
      </section>
    </main>
  );
}
