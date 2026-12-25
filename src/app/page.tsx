import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Clapperboard,
  Disc3,
  Lightbulb,
  Music2,
} from "lucide-react";

const modules = [
  {
    number: "01",
    title: "Release Manager",
    description:
      "Keep every project organised, from early planning and production details to the final release checklist.",
    icon: Disc3,
  },
  {
    number: "02",
    title: "Idea Machine",
    description:
      "Turn a creative brief into thoughtful titles, descriptions, keywords and campaign directions.",
    icon: Lightbulb,
  },
  {
    number: "03",
    title: "Release Publisher",
    description:
      "Bring your finished work together in a polished public release page, ready to share.",
    icon: Clapperboard,
  },
];

export default function Home() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#f5f1e8] text-[#211b17]">
      <header className="relative z-10 mx-auto flex w-full max-w-[1440px] items-center justify-between px-6 py-6 md:px-12 lg:px-16">
        <Link href="/" className="flex items-center gap-3" aria-label="STUDIOFLOW home">
          <span className="flex h-10 w-10 items-center justify-center border border-[#a58a61] bg-[#211b17] text-[#eae2d4]">
            <Music2 size={19} strokeWidth={1.5} />
          </span>
          <span>
            <span className="display-font block text-xl tracking-wide">STUDIOFLOW</span>
            <span className="eyebrow mt-0.5 block text-[#8d7759]">Creative operations</span>
          </span>
        </Link>

        <nav className="flex items-center gap-5 sm:gap-8">
          <a href="#platform" className="hidden text-sm text-[#82786d] transition hover:text-[#211b17] sm:inline">
            Platform
          </a>
          <a href="#workflow" className="hidden text-sm text-[#82786d] transition hover:text-[#211b17] sm:inline">
            How it works
          </a>
          <Link
            href="/login"
            className="inline-flex items-center gap-2 border border-[#c7b99f] px-4 py-2.5 text-xs font-semibold tracking-wide transition hover:border-[#211b17] hover:bg-[#eae2d4] sm:px-5 sm:text-sm"
          >
            Sign in <ArrowUpRight size={15} />
          </Link>
        </nav>
      </header>

      <section className="relative mx-auto grid min-h-[650px] w-full max-w-[1440px] items-center gap-12 px-6 pb-20 pt-14 md:px-12 md:pb-28 md:pt-20 lg:grid-cols-[1.05fr_0.95fr] lg:px-16">
        <div className="relative z-10 max-w-2xl">
          <p className="eyebrow flex items-center gap-3 text-[#8d7759]">
            <span className="h-px w-8 bg-[#a58a61]" />
            A considered space for creative work
          </p>
          <h1 className="display-font mt-7 text-[clamp(3.5rem,8vw,7.4rem)] leading-[0.94] tracking-[-0.055em]">
            From first idea
            <br />
            to <span className="italic text-[#8d7759]">final release.</span>
          </h1>
          <p className="mt-8 max-w-lg text-base leading-8 text-[#746a60] md:text-lg">
            STUDIOFLOW brings creative projects, release planning, marketing ideas
            and publishing into one focused workspace — so the process behind
            every release feels as considered as the work itself.
          </p>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/login"
              className="inline-flex items-center justify-center gap-3 bg-[#211b17] px-7 py-4 text-sm font-medium text-[#f5f1e8] transition hover:bg-[#49382c]"
            >
              Enter your workspace <ArrowRight size={17} />
            </Link>
            <a
              href="#platform"
              className="inline-flex items-center justify-center border border-[#d8cebf] px-7 py-4 text-sm text-[#362b24] transition hover:border-[#a58a61] hover:bg-[#eae2d4]"
            >
              Explore the platform
            </a>
          </div>
          <p className="mt-6 text-xs text-[#9a8f82]">
            Private workspace access for authorised studio members.
          </p>
        </div>

        <div className="relative mx-auto w-full max-w-[560px] lg:ml-auto">
          <div className="absolute -right-10 -top-10 h-48 w-48 rounded-full border border-[#d8cebf]" />
          <div className="absolute -bottom-8 -left-8 h-36 w-36 rounded-full border border-[#c7b99f]" />
          <div className="relative border border-[#cfc3b1] bg-[#eae2d4] p-3 shadow-[0_30px_80px_rgba(54,43,36,0.10)] sm:p-5">
            <div className="flex items-center justify-between border-b border-[#d4c8b7] px-2 pb-4">
              <div>
                <p className="eyebrow text-[#8d7759]">Studio overview</p>
                <p className="display-font mt-1 text-xl">The creative process</p>
              </div>
              <span className="eyebrow text-[#9a8f82]">STF / 001</span>
            </div>
            <div className="grid grid-cols-2 gap-3 py-4">
              <div className="bg-[#f5f1e8] p-4 sm:p-5">
                <p className="eyebrow text-[#82786d]">In production</p>
                <p className="display-font mt-3 text-4xl">04</p>
                <p className="mt-1 text-xs text-[#9a8f82]">Projects in motion</p>
              </div>
              <div className="bg-[#211b17] p-4 text-[#f5f1e8] sm:p-5">
                <p className="eyebrow text-[#c7b99f]">Ready to publish</p>
                <p className="display-font mt-3 text-4xl">02</p>
                <p className="mt-1 text-xs text-[#b5a99a]">Awaiting release</p>
              </div>
            </div>
            <div className="bg-[#f5f1e8] p-4 sm:p-5">
              <div className="mb-4 flex items-center justify-between">
                <p className="eyebrow text-[#82786d]">Release timeline</p>
                <span className="text-xs text-[#9a8f82]">Q4 / 2026</span>
              </div>
              {[
                ["01", "The quiet hours", "Music · In production", "w-[72%]"],
                ["02", "After the rain", "Music video · Planning", "w-[48%]"],
                ["03", "Fragments of light", "Short film · Ready", "w-[90%]"],
              ].map(([number, title, detail, width]) => (
                <div key={number} className="flex items-center gap-3 border-t border-[#e2d9cc] py-3">
                  <span className="text-[10px] text-[#a58a61]">{number}</span>
                  <div className="min-w-0 flex-1">
                    <p className="display-font truncate text-base">{title}</p>
                    <p className="mt-0.5 text-[10px] text-[#918679]">{detail}</p>
                  </div>
                  <div className="h-1 w-16 overflow-hidden bg-[#e4dbce] sm:w-24">
                    <div className={`h-full bg-[#a58a61] ${width}`} />
                  </div>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between px-2 pt-4">
              <span className="eyebrow text-[#9a8f82]">One workspace. Every release.</span>
              <span className="display-font text-sm italic text-[#8d7759]">Make it matter.</span>
            </div>
          </div>
        </div>
      </section>

      <section id="platform" className="border-y border-[#d8cebf] bg-[#eee8dc]">
        <div className="mx-auto max-w-[1440px] px-6 py-20 md:px-12 md:py-24 lg:px-16">
          <div className="grid gap-8 md:grid-cols-[0.7fr_1.3fr] md:items-end">
            <div>
              <p className="eyebrow text-[#8d7759]">The platform</p>
              <h2 className="display-font mt-4 text-4xl leading-tight md:text-5xl">
                The work behind
                <br />the work.
              </h2>
            </div>
            <p className="max-w-xl text-sm leading-7 text-[#746a60] md:justify-self-end md:text-base">
              Great releases involve more than the final asset. STUDIOFLOW gives
              the planning, creative development and delivery process a shared home.
            </p>
          </div>

          <div className="mt-14 grid gap-px border border-[#d8cebf] bg-[#d8cebf] md:grid-cols-3">
            {modules.map((module) => {
              const Icon = module.icon;
              return (
                <article key={module.number} className="bg-[#f5f1e8] p-7 md:p-9">
                  <div className="flex items-center justify-between">
                    <span className="eyebrow text-[#a58a61]">{module.number} / Module</span>
                    <Icon size={21} strokeWidth={1.35} className="text-[#8d7759]" />
                  </div>
                  <h3 className="display-font mt-12 text-2xl">{module.title}</h3>
                  <p className="mt-4 min-h-20 text-sm leading-7 text-[#82786d]">
                    {module.description}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section id="workflow" className="mx-auto grid max-w-[1440px] gap-10 px-6 py-20 md:px-12 md:py-24 lg:grid-cols-2 lg:items-center lg:px-16">
        <div>
          <p className="eyebrow text-[#8d7759]">A connected workflow</p>
          <h2 className="display-font mt-4 max-w-xl text-4xl leading-tight md:text-5xl">
            Keep the creative momentum moving.
          </h2>
        </div>
        <div className="space-y-5 text-sm leading-7 text-[#746a60]">
          <p>
            Start with a project. Shape its story and supporting materials. Bring
            the details together and prepare a release page that is ready to share.
          </p>
          <p>
            Instead of scattering information across documents and tools, keep
            the context of each release connected from the first brief to the
            published work.
          </p>
          <Link href="/login" className="inline-flex items-center gap-2 border-b border-[#a58a61] pb-2 text-sm font-semibold text-[#362b24] transition hover:text-[#8d7759]">
            Sign in to STUDIOFLOW <ArrowUpRight size={15} />
          </Link>
        </div>
      </section>

      <footer className="border-t border-[#d8cebf] bg-[#211b17] text-[#f5f1e8]">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-5 px-6 py-8 sm:flex-row sm:items-center sm:justify-between md:px-12 lg:px-16">
          <div className="flex items-center gap-3">
            <Music2 size={18} className="text-[#c7b99f]" />
            <span className="display-font tracking-wide">STUDIOFLOW</span>
          </div>
          <p className="eyebrow text-[#a69b8d]">From creative idea to published release.</p>
          <p className="text-xs text-[#82786d]">© 2026 STUDIOFLOW</p>
        </div>
      </footer>
    </main>
  );
}
