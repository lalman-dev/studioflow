import {
  ArrowUpRight,
  Bell,
  CalendarDays,
  ChevronDown,
  CirclePlus,
  Clapperboard,
  Disc3,
  LayoutDashboard,
  Lightbulb,
  MoreHorizontal,
  Music2,
  Search,
  Settings2,
  Sparkles,
} from "lucide-react";

const releases = [
  {
    title: "Midnight Echoes",
    artist: "Elena Rivers",
    type: "Music",
    date: "Jan 12, 2027",
    status: "In production",
    artwork:
      "https://images.unsplash.com/photo-1519608487953-e999c86e7455?w=600&q=85",
  },
  {
    title: "The Last Light",
    artist: "Northbound Pictures",
    type: "Short film",
    date: "Jan 18, 2027",
    status: "Ready",
    artwork:
      "https://images.unsplash.com/photo-1478720568477-152d9b164e26?w=600&q=85",
  },
  {
    title: "Afterglow",
    artist: "Daniel Hayes",
    type: "Music video",
    date: "Jan 24, 2027",
    status: "Planning",
    artwork:
      "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=600&q=85",
  },
];

const navigation = [
  { label: "Overview", icon: LayoutDashboard, active: true },
  { label: "Releases", icon: Disc3, active: false },
  { label: "Idea Machine", icon: Lightbulb, active: false },
  { label: "Publishing", icon: Clapperboard, active: false },
];

function SectionLabel({ children }: { children: React.ReactNode }) {
  return <p className="eyebrow text-[#82786d]">{children}</p>;
}

export default function Home() {
  return (
    <main className="min-h-screen bg-[#f5f1e8] md:flex">
      <aside className="flex w-full flex-col justify-between bg-[#211b17] px-5 py-5 text-[#f5f1e8] md:sticky md:top-0 md:h-screen md:w-[250px] md:shrink-0 md:px-6 md:py-7">
        <div>
          <div className="mb-6 md:mb-14">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center border border-[#a58a61] text-[#c7b99f]">
                <Music2 size={19} strokeWidth={1.5} />
              </div>
              <div>
                <p className="display-font text-xl tracking-wide">studioflow</p>
                <p className="eyebrow mt-1 text-[#a58a61]">
                  Creative operations
                </p>
              </div>
            </div>
          </div>

          <div className="hidden md:block">
            <SectionLabel>Workspace</SectionLabel>
          </div>

          <nav className="mt-3 flex gap-1 overflow-x-auto pb-1 md:mt-4 md:block md:space-y-1 md:overflow-visible md:pb-0">
            {navigation.map((item) => {
              const Icon = item.icon;

              return (
                <a
                  key={item.label}
                  href="#"
                  className={`flex shrink-0 items-center gap-2 whitespace-nowrap px-3 py-2.5 text-xs transition md:gap-3 md:py-3 md:text-sm ${
                    item.active
                      ? "bg-[#362b24] text-[#f5f1e8]"
                      : "text-[#a69b8d] hover:bg-[#302720] hover:text-white"
                  }`}
                >
                  <Icon size={17} strokeWidth={1.6} />
                  {item.label}
                  {item.label === "Idea Machine" && (
                    <Sparkles
                      className="ml-0.5 text-[#a58a61] md:ml-auto"
                      size={14}
                    />
                  )}
                </a>
              );
            })}
          </nav>
        </div>

        <div className="hidden border-t border-[#514237] pt-5 md:block">
          <a
            href="#"
            className="flex items-center gap-3 px-2 py-2 text-sm text-[#a69b8d] hover:text-white"
          >
            <Settings2 size={17} />
            Settings
          </a>

          <div className="mt-5 flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#c7b99f] text-sm font-semibold text-[#211b17]">
              S
            </div>
            <div>
              <p className="text-sm text-[#f5f1e8]">Studio account</p>
              <p className="text-xs text-[#a69b8d]">Free workspace</p>
            </div>
            <ChevronDown className="ml-auto text-[#a69b8d]" size={16} />
          </div>
        </div>
      </aside>

      <section className="min-w-0 flex-1 px-5 py-6 md:px-10 md:py-9 lg:px-14">
        <header className="flex items-center justify-between border-b border-[#d8cebf] pb-5 md:pb-6">
          <div>
            <p className="eyebrow text-[#82786d]">Your workspace</p>
            <p className="mt-1 text-sm text-[#362b24]">
              Creative control, from idea to release.
            </p>
          </div>

          <div className="flex items-center gap-4">
            <button
              aria-label="Search"
              className="text-[#82786d] hover:text-[#211b17]"
            >
              <Search size={19} />
            </button>
            <button
              aria-label="Notifications"
              className="text-[#82786d] hover:text-[#211b17]"
            >
              <Bell size={19} />
            </button>
            <div className="hidden h-8 w-8 items-center justify-center rounded-full bg-[#362b24] text-xs text-white sm:flex">
              S
            </div>
          </div>
        </header>

        <div className="flex flex-col justify-between gap-6 py-8 sm:flex-row sm:items-end md:py-10">
          <div>
            <p className="eyebrow text-[#a58a61]">
              Thursday · December 25, 2026
            </p>

            <h1 className="display-font mt-3 text-4xl leading-tight tracking-tight text-[#211b17] md:text-5xl">
              Make something
              <br />
              <span className="italic text-[#8d7759]">worth releasing.</span>
            </h1>

            <p className="mt-4 max-w-md text-sm leading-6 text-[#82786d]">
              Your creative projects, marketing ideas and releases — all in one
              considered workspace.
            </p>
          </div>

          <button className="flex w-fit items-center gap-2 bg-[#211b17] px-5 py-3 text-sm text-[#f5f1e8] transition hover:bg-[#49382c]">
            <CirclePlus size={17} />
            New release
          </button>
        </div>

        <div className="grid grid-cols-2 gap-px border border-[#d8cebf] bg-[#d8cebf] lg:grid-cols-4">
          {[
            {
              label: "Total releases",
              value: "12",
              note: "Across all projects",
            },
            {
              label: "In production",
              value: "04",
              note: "Currently in progress",
            },
            {
              label: "Ready to publish",
              value: "03",
              note: "Awaiting release",
            },
            {
              label: "Published",
              value: "05",
              note: "Live projects",
            },
          ].map((stat) => (
            <div key={stat.label} className="bg-[#f5f1e8] p-4 md:p-6">
              <SectionLabel>{stat.label}</SectionLabel>
              <p className="display-font mt-3 text-3xl text-[#211b17] md:mt-4 md:text-4xl">
                {stat.value}
              </p>
              <p className="mt-2 text-xs text-[#82786d]">{stat.note}</p>
            </div>
          ))}
        </div>

        <div className="mt-10 grid gap-10 lg:mt-12 lg:grid-cols-[1fr_290px]">
          <div>
            <div className="flex items-end justify-between border-b border-[#d8cebf] pb-4">
              <div>
                <SectionLabel>Your projects</SectionLabel>
                <h2 className="display-font mt-2 text-2xl text-[#211b17]">
                  Upcoming releases
                </h2>
              </div>

              <a
                href="#"
                className="flex items-center gap-1 text-xs text-[#82786d] hover:text-[#211b17]"
              >
                View all <ArrowUpRight size={14} />
              </a>
            </div>

            <div className="divide-y divide-[#d8cebf]">
              {releases.map((release) => (
                <article
                  key={release.title}
                  className="flex items-center gap-3 py-5 md:gap-4"
                >
                  <img
                    src={release.artwork}
                    alt={`${release.title} artwork`}
                    className="h-[68px] w-[68px] shrink-0 object-cover md:h-[76px] md:w-[76px]"
                  />

                  <div className="min-w-0 flex-1">
                    <p className="display-font truncate text-base text-[#211b17] md:text-lg">
                      {release.title}
                    </p>

                    <p className="mt-1 truncate text-xs text-[#82786d]">
                      {release.artist} · {release.type}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-[#82786d]">
                      <CalendarDays size={13} />
                      {release.date}
                      <span className="text-[#c7b99f]">/</span>
                      {release.status}
                    </div>
                  </div>

                  <button
                    aria-label={`More options for ${release.title}`}
                    className="shrink-0 text-[#82786d] hover:text-[#211b17]"
                  >
                    <MoreHorizontal size={19} />
                  </button>
                </article>
              ))}
            </div>
          </div>

          <aside>
            <SectionLabel>Creative tools</SectionLabel>

            <h2 className="display-font mt-2 text-2xl text-[#211b17]">
              Make your next move.
            </h2>

            <div className="mt-5 border border-[#d8cebf] bg-[#eae2d4] p-5">
              <div className="flex items-center justify-between">
                <Lightbulb size={20} className="text-[#8d7759]" />
                <span className="eyebrow text-[#8d7759]">AI studio</span>
              </div>

              <h3 className="display-font mt-7 text-xl text-[#211b17]">
                Ideas into impact.
              </h3>

              <p className="mt-2 text-xs leading-5 text-[#82786d]">
                Develop YouTube titles, descriptions, hashtags and creative
                directions for your next release.
              </p>

              <button className="mt-6 flex items-center gap-2 text-xs font-semibold text-[#362b24]">
                Open Idea Machine <ArrowUpRight size={14} />
              </button>
            </div>

            <div className="mt-4 border border-[#d8cebf] p-5">
              <div className="flex items-center justify-between">
                <Clapperboard size={19} className="text-[#8d7759]" />
                <span className="eyebrow text-[#82786d]">Publishing</span>
              </div>

              <p className="display-font mt-5 text-lg text-[#211b17]">
                Your next release deserves a stage.
              </p>

              <p className="mt-2 text-xs leading-5 text-[#82786d]">
                Create a beautiful public page for your work.
              </p>
            </div>
          </aside>
        </div>

        <footer className="mt-12 border-t border-[#d8cebf] py-5 text-[10px] tracking-wider text-[#82786d] md:mt-16">
          STUDIOFLOW © 2026 — MADE FOR THE CREATIVE PROCESS.
        </footer>
      </section>
    </main>
  );
}
