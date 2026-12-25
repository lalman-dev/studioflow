"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Clapperboard,
  Disc3,
  LayoutDashboard,
  Lightbulb,
  Music2,
  Settings2,
} from "lucide-react";

const items = [
  { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { label: "Releases", href: "/dashboard/releases", icon: Disc3 },
  { label: "Idea Machine", href: "/dashboard/ideas", icon: Lightbulb },
  { label: "Publishing", href: "/dashboard/publishing", icon: Clapperboard },
];

export default function WorkspaceNavigation() {
  const pathname = usePathname();

  return (
    <aside className="flex w-full flex-col justify-between bg-[#211b17] px-5 py-5 text-[#f5f1e8] md:sticky md:top-0 md:h-screen md:w-[250px] md:shrink-0 md:px-6 md:py-7">
      <div>
        <Link href="/dashboard" className="mb-6 flex items-center gap-3 md:mb-14" aria-label="STUDIOFLOW workspace">
          <span className="flex h-9 w-9 items-center justify-center border border-[#a58a61] text-[#c7b99f]">
            <Music2 size={19} strokeWidth={1.5} />
          </span>
          <span>
            <span className="display-font block text-xl tracking-wide">studioflow</span>
            <span className="eyebrow mt-1 block text-[#a58a61]">Creative operations</span>
          </span>
        </Link>

        <p className="eyebrow hidden text-[#82786d] md:block">Workspace</p>
        <nav aria-label="Workspace navigation" className="mt-3 flex gap-1 overflow-x-auto pb-1 md:mt-4 md:block md:space-y-1 md:overflow-visible md:pb-0">
          {items.map(({ label, href, icon: Icon }) => {
            const active = href === "/dashboard"
              ? pathname === href
              : pathname === href || pathname.startsWith(`${href}/`);

            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex shrink-0 items-center gap-2 whitespace-nowrap px-3 py-2.5 text-xs transition md:gap-3 md:py-3 md:text-sm ${
                  active
                    ? "bg-[#362b24] text-[#f5f1e8]"
                    : "text-[#a69b8d] hover:bg-[#302720] hover:text-white"
                }`}
              >
                <Icon size={17} strokeWidth={1.6} />
                {label}
                {label === "Idea Machine" && (
                  <span className="ml-0.5 text-[#a58a61] md:ml-auto" aria-label="AI feature">✦</span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="hidden border-t border-[#514237] pt-5 md:block">
        <Link href="/dashboard" className="flex items-center gap-3 px-2 py-2 text-sm text-[#a69b8d] hover:text-white">
          <Settings2 size={17} /> Workspace settings
        </Link>
        <div className="mt-5 flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#c7b99f] text-sm font-semibold text-[#211b17]">S</span>
          <span>
            <span className="block text-sm text-[#f5f1e8]">Studio account</span>
            <span className="block text-xs text-[#a69b8d]">Private workspace</span>
          </span>
        </div>
      </div>
    </aside>
  );
}
