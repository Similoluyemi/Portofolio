import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      {
        title:
          "FameCliff Digital Pro — Communications, Publishing & Creative Strategy",
      },
      {
        name: "description",
        content:
          "Founder-led communications, digital media, book publishing, and creative project development. Turning vision into value with story-first strategy.",
      },
      {
        property: "og:title",
        content: "FameCliff Digital Pro — Founder Portfolio",
      },
      {
        property: "og:description",
        content:
          "Strategic communications, digital campaigns, book publishing, and creative consulting from the Founder of FameCliff Digital Pro.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "manifest", href: "/manifest.webmanifest" },
      { rel: "apple-touch-icon", href: "/favicon.ico" },
    ],
  }),
  component: Index,
});

/* ---------- Local CMS state ---------- */

type Content = {
  brand: string;
  navTagline: string;
  heroHeadline: string;
  heroSub: string;
  heroCta: string;
  heroImage: string;
  missionEyebrow: string;
  missionBody: string;
  divisionsEyebrow: string;
  divisionsTitle: string;
  divisionsIntro: string;
  divisions: { title: string; body: string }[];
  stats: { value: string; label: string }[];
  partnersEyebrow: string;
  partnersTitle: string;
  partnersBody: string;
  email: string;
  linkedin: string;
  socials: { label: string; href: string }[];
  footNote: string;
};

const DEFAULTS: Content = {
  brand: "FameCliff Digital Pro",
  navTagline: "Founder's Portfolio",
  heroHeadline:
    "I help ideas find their voice, and brands find their people.",
  heroSub:
    "Brought to you by the Founder of FameCliff Digital Pro. Turning vision into value through communications strategy, digital media, book publishing, and creative project development.",
  heroCta: "Let's Collaborate",
  heroImage: "",
  missionEyebrow: "The Philosophy",
  missionBody:
    "At the heart of what I do is storytelling: stories that sell, connect, teach, and sometimes, simply stir the soul. Whether it's a manuscript, a brand message, a social media strategy, or a business pitch, I listen between the lines, rework the raw, and help it shine—without losing its soul.",
  divisionsEyebrow: "The Agency",
  divisionsTitle: "FameCliff Digital Pro",
  divisionsIntro:
    "A multidisciplinary studio led by its founder — built for brands that refuse to sound like everyone else.",
  divisions: [
    {
      title: "Strategic Communications",
      body: "Crafting powerful narratives for authors, public figures, and businesses.",
    },
    {
      title: "Digital Campaigns",
      body: "Building targeted digital media strategies that spark conversations and conversions.",
    },
    {
      title: "Book Publishing",
      body: "Navigating the journey from raw manuscript to polished, market-ready publications.",
    },
    {
      title: "Creative Consulting",
      body: "Delivering deep thinking, smart writing, and bold execution across media production.",
    },
  ],
  stats: [
    { value: "12+", label: "Years in storytelling" },
    { value: "40+", label: "Brands & authors served" },
    { value: "4", label: "Practice areas" },
    { value: "∞", label: "Ideas worth telling" },
  ],
  partnersEyebrow: "Partnerships",
  partnersTitle: "Let's Build Something Bold",
  partnersBody:
    "Open to high-impact partnerships, publishing projects, and creative collaborations across industries. If you need someone who can think deeply, write smartly, and execute boldly, let's talk.",
  email: "hello@famecliffdigital.com",
  linkedin: "https://www.linkedin.com/",
  socials: [
    { label: "Instagram", href: "https://instagram.com/" },
    { label: "X / Twitter", href: "https://x.com/" },
    { label: "Behance", href: "https://behance.net/" },
  ],
  footNote: "© FameCliff Digital Pro. Story-first, always.",
};

const STORAGE_KEY = "famecliff.content.v1";
const EDIT_KEY = "famecliff.editmode.v1";

function useContent() {
  const [content, setContent] = useState<Content>(DEFAULTS);
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setContent({ ...DEFAULTS, ...JSON.parse(raw) });
    } catch {}
    setHydrated(true);
  }, []);
  const update = useCallback((patch: Partial<Content>) => {
    setContent((prev) => {
      const next = { ...prev, ...patch };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  }, []);
  const reset = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setContent(DEFAULTS);
  }, []);
  return { content, update, reset, hydrated };
}

/* ---------- Editable primitives ---------- */

import { createElement } from "react";

function Editable({
  as = "span",
  value,
  onChange,
  editing,
  multiline = false,
  className = "",
}: {
  as?: string;
  value: string;
  onChange: (v: string) => void;
  editing: boolean;
  multiline?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (ref.current && ref.current.textContent !== value) {
      ref.current.textContent = value;
    }
  }, [value, editing]);

  return createElement(
    as,
    {
      ref,
      contentEditable: editing,
      suppressContentEditableWarning: true,
      onBlur: (e: React.FocusEvent<HTMLElement>) => {
        const text = e.currentTarget.textContent ?? "";
        if (text !== value) onChange(text);
      },
      onKeyDown: (e: React.KeyboardEvent<HTMLElement>) => {
        if (!multiline && e.key === "Enter") {
          e.preventDefault();
          (e.currentTarget as HTMLElement).blur();
        }
      },
      className:
        className +
        (editing
          ? " outline-dashed outline-2 outline-offset-4 outline-[color:var(--fc-blue)]/40 rounded-sm focus:outline-[color:var(--fc-blue)]"
          : ""),
    },
    value,
  );
}

function ImageSlot({
  src,
  onChange,
  editing,
  className = "",
  aspect = "aspect-[4/5]",
  label = "Executive portrait",
}: {
  src: string;
  onChange: (v: string) => void;
  editing: boolean;
  className?: string;
  aspect?: string;
  label?: string;
}) {
  const promptForUrl = () => {
    const next = window.prompt("Paste image URL", src || "");
    if (next !== null) onChange(next.trim());
  };
  return (
    <div
      className={`relative overflow-hidden bg-[color:var(--fc-cream)] ${aspect} ${className}`}
    >
      {src ? (
        <img
          src={src}
          alt={label}
          className="h-full w-full object-cover"
          loading="lazy"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center p-6 text-center">
          <div>
            <div className="mx-auto mb-3 h-10 w-10 rounded-full border border-[color:var(--fc-blue)]/40" />
            <p className="text-xs uppercase tracking-[0.28em] text-[color:var(--fc-ink)]/60">
              {label}
            </p>
            <p className="mt-2 text-[11px] text-[color:var(--fc-ink)]/40">
              {editing ? "Click to paste an image URL" : "Awaiting artwork"}
            </p>
          </div>
        </div>
      )}
      {editing && (
        <button
          type="button"
          onClick={promptForUrl}
          className="absolute inset-0 flex items-center justify-center bg-[color:var(--fc-ink)]/0 text-xs font-medium uppercase tracking-[0.24em] text-white opacity-0 transition hover:bg-[color:var(--fc-ink)]/60 hover:opacity-100"
        >
          Set image URL
        </button>
      )}
    </div>
  );
}

/* ---------- Page ---------- */

function Index() {
  const { content, update, reset, hydrated } = useContent();
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    try {
      setEditing(localStorage.getItem(EDIT_KEY) === "1");
    } catch {}
  }, []);
  useEffect(() => {
    try {
      localStorage.setItem(EDIT_KEY, editing ? "1" : "0");
    } catch {}
  }, [editing]);

  // Register PWA service worker (guarded)
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!("serviceWorker" in navigator)) return;
    const host = window.location.hostname;
    const inIframe = window.self !== window.top;
    const isPreview =
      host.startsWith("id-preview--") ||
      host.startsWith("preview--") ||
      host.endsWith(".lovableproject.com") ||
      host.endsWith(".lovableproject-dev.com") ||
      host.endsWith(".beta.lovable.dev") ||
      inIframe;
    if (isPreview) return;
    navigator.serviceWorker.register("/sw.js").catch((e) => console.warn(e));
  }, []);

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  if (!hydrated) {
    return <div className="min-h-screen bg-[color:var(--fc-paper)]" />;
  }

  const c = content;

  return (
    <div className="min-h-screen bg-[color:var(--fc-paper)] text-[color:var(--fc-ink)] antialiased">
      {/* Admin toggle */}
      <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2">
        {editing && (
          <button
            onClick={() => {
              if (confirm("Reset all content to defaults?")) reset();
            }}
            className="rounded-full border border-[color:var(--fc-blue)]/30 bg-white px-3 py-2 text-[11px] font-medium uppercase tracking-[0.2em] text-[color:var(--fc-blue)] shadow-sm hover:bg-[color:var(--fc-cream)]"
          >
            Reset
          </button>
        )}
        {typeof window !== 'undefined' && window.location.search.includes('edit=true') && (
        <button
          onClick={() => setEditing((v) => !v)}
          className={`rounded-full px-4 py-2 text-[11px] font-medium uppercase tracking-[0.24em] shadow-lg transition ${
            editing
              ? "bg-[color:var(--fc-blue)] text-white"
              : "bg-white text-[color:var(--fc-ink)] border border-[color:var(--fc-ink)]/15 hover:border-[color:var(--fc-blue)]"
          }`}
          aria-pressed={editing}
        >
          {editing ? "● Editing" : "Admin Edit Mode"}
        </button>
      )}
      </div>
      {/* Top rule / masthead */}
      <header className="border-b border-[color:var(--fc-ink)]/10">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 md:px-10">
          <div className="flex items-baseline gap-3">
            <span className="h-2 w-2 rounded-full bg-[color:var(--fc-blue)]" />
            <Editable
              as="span"
              editing={editing}
              value={c.brand}
              onChange={(v) => update({ brand: v })}
              className="font-serif text-lg tracking-tight"
            />
          </div>
          <Editable
            as="span"
            editing={editing}
            value={c.navTagline}
            onChange={(v) => update({ navTagline: v })}
            className="hidden text-[11px] uppercase tracking-[0.32em] text-[color:var(--fc-ink)]/60 md:inline"
          />
        </div>
      </header>

      {/* HERO */}
      <section className="relative">
        <div className="mx-auto grid max-w-7xl gap-12 px-6 py-16 md:grid-cols-12 md:gap-10 md:px-10 md:py-24">
          <div className="md:col-span-7">
            <div className="mb-8 flex items-center gap-3 text-[11px] uppercase tracking-[0.32em] text-[color:var(--fc-blue)]">
              <span>Issue 01</span>
              <span className="h-px w-10 bg-[color:var(--fc-blue)]/50" />
              <span>Founder Feature</span>
            </div>
            <Editable
              as="h1"
              editing={editing}
              multiline
              value={c.heroHeadline}
              onChange={(v) => update({ heroHeadline: v })}
              className="font-serif text-[42px] leading-[1.05] tracking-tight text-[color:var(--fc-ink)] md:text-[68px]"
            />
            <Editable
              as="p"
              editing={editing}
              multiline
              value={c.heroSub}
              onChange={(v) => update({ heroSub: v })}
              className="mt-8 max-w-xl text-base leading-relaxed text-[color:var(--fc-ink)]/75 md:text-lg"
            />
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <button
                onClick={() => scrollTo("partners")}
                className="group inline-flex items-center gap-3 rounded-none bg-[color:var(--fc-blue)] px-7 py-4 text-sm font-medium uppercase tracking-[0.24em] text-white transition hover:bg-[color:var(--fc-blue-deep)]"
              >
                <Editable
                  as="span"
                  editing={editing}
                  value={c.heroCta}
                  onChange={(v) => update({ heroCta: v })}
                />
                <span className="transition group-hover:translate-x-1">→</span>
              </button>
              <button
                onClick={() => scrollTo("divisions")}
                className="text-sm uppercase tracking-[0.24em] text-[color:var(--fc-ink)]/70 underline-offset-8 hover:text-[color:var(--fc-blue)] hover:underline"
              >
                Explore the practice
              </button>
            </div>
          </div>

          <div className="md:col-span-5">
            <div className="relative">
              <div className="absolute -left-4 -top-4 h-24 w-24 border-l-2 border-t-2 border-[color:var(--fc-blue)]" />
              <div className="absolute -bottom-4 -right-4 h-24 w-24 border-b-2 border-r-2 border-[color:var(--fc-blue)]" />
              <ImageSlot
                src={c.heroImage}
                onChange={(v) => update({ heroImage: v })}
                editing={editing}
                aspect="aspect-[4/5]"
                label="Executive Portrait"
                className="shadow-[0_30px_60px_-30px_rgba(17,24,39,0.35)]"
              />
            </div>
          </div>
        </div>

        {/* Stats strip */}
        <div className="border-y border-[color:var(--fc-ink)]/10 bg-white">
          <div className="mx-auto grid max-w-7xl grid-cols-2 divide-x divide-[color:var(--fc-ink)]/10 md:grid-cols-4">
            {c.stats.map((s, i) => (
              <div key={i} className="px-6 py-8 md:px-10">
                <Editable
                  as="div"
                  editing={editing}
                  value={s.value}
                  onChange={(v) => {
                    const next = [...c.stats];
                    next[i] = { ...next[i], value: v };
                    update({ stats: next });
                  }}
                  className="font-serif text-4xl text-[color:var(--fc-blue)] md:text-5xl"
                />
                <Editable
                  as="div"
                  editing={editing}
                  value={s.label}
                  onChange={(v) => {
                    const next = [...c.stats];
                    next[i] = { ...next[i], label: v };
                    update({ stats: next });
                  }}
                  className="mt-2 text-[11px] uppercase tracking-[0.28em] text-[color:var(--fc-ink)]/60"
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* MISSION */}
      <section className="px-6 py-24 md:px-10 md:py-32">
        <div className="mx-auto max-w-4xl">
          <div className="mb-6 flex items-center justify-center gap-3 text-[11px] uppercase tracking-[0.32em] text-[color:var(--fc-blue)]">
            <span className="h-px w-10 bg-[color:var(--fc-blue)]/50" />
            <Editable
              as="span"
              editing={editing}
              value={c.missionEyebrow}
              onChange={(v) => update({ missionEyebrow: v })}
            />
            <span className="h-px w-10 bg-[color:var(--fc-blue)]/50" />
          </div>
          <div className="relative border-y-2 border-[color:var(--fc-blue)] bg-white px-8 py-14 md:px-16 md:py-20">
            <span className="absolute left-6 top-4 font-serif text-6xl leading-none text-[color:var(--fc-blue)]/80 md:left-10 md:text-8xl">
              “
            </span>
            <Editable
              as="p"
              editing={editing}
              multiline
              value={c.missionBody}
              onChange={(v) => update({ missionBody: v })}
              className="text-center font-serif text-2xl leading-[1.4] text-[color:var(--fc-ink)] md:text-[32px]"
            />
            <span className="absolute bottom-4 right-6 font-serif text-6xl leading-none text-[color:var(--fc-blue)]/80 md:bottom-6 md:right-10 md:text-8xl">
              ”
            </span>
          </div>
        </div>
      </section>

      {/* DIVISIONS */}
      <section id="divisions" className="bg-white px-6 py-24 md:px-10 md:py-32">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-10 md:grid-cols-12">
            <div className="md:col-span-5">
              <div className="mb-4 text-[11px] uppercase tracking-[0.32em] text-[color:var(--fc-blue)]">
                <Editable
                  as="span"
                  editing={editing}
                  value={c.divisionsEyebrow}
                  onChange={(v) => update({ divisionsEyebrow: v })}
                />
              </div>
              <Editable
                as="h2"
                editing={editing}
                value={c.divisionsTitle}
                onChange={(v) => update({ divisionsTitle: v })}
                className="font-serif text-4xl leading-tight tracking-tight md:text-5xl"
              />
              <Editable
                as="p"
                editing={editing}
                multiline
                value={c.divisionsIntro}
                onChange={(v) => update({ divisionsIntro: v })}
                className="mt-6 max-w-md text-base leading-relaxed text-[color:var(--fc-ink)]/75"
              />
            </div>

            <div className="md:col-span-7">
              <ul className="divide-y divide-[color:var(--fc-ink)]/10 border-y border-[color:var(--fc-ink)]/10">
                {c.divisions.map((d, i) => (
                  <li
                    key={i}
                    className="group grid grid-cols-[auto_1fr] gap-6 py-8 md:grid-cols-[80px_1fr] md:gap-10 md:py-10"
                  >
                    <div className="font-serif text-2xl text-[color:var(--fc-blue)]">
                      {String(i + 1).padStart(2, "0")}
                    </div>
                    <div>
                      <Editable
                        as="h3"
                        editing={editing}
                        value={d.title}
                        onChange={(v) => {
                          const next = [...c.divisions];
                          next[i] = { ...next[i], title: v };
                          update({ divisions: next });
                        }}
                        className="font-serif text-2xl tracking-tight md:text-3xl"
                      />
                      <Editable
                        as="p"
                        editing={editing}
                        multiline
                        value={d.body}
                        onChange={(v) => {
                          const next = [...c.divisions];
                          next[i] = { ...next[i], body: v };
                          update({ divisions: next });
                        }}
                        className="mt-3 max-w-xl text-[color:var(--fc-ink)]/75"
                      />
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* PARTNERS */}
      <section
        id="partners"
        className="relative overflow-hidden bg-[color:var(--fc-blue)] text-white"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.08]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 20%, white 1px, transparent 1px), radial-gradient(circle at 80% 60%, white 1px, transparent 1px)",
            backgroundSize: "48px 48px, 64px 64px",
          }}
        />
        <div className="relative mx-auto max-w-5xl px-6 py-24 text-center md:px-10 md:py-32">
          <div className="mb-6 flex items-center justify-center gap-3 text-[11px] uppercase tracking-[0.32em] text-white/70">
            <span className="h-px w-10 bg-white/40" />
            <Editable
              as="span"
              editing={editing}
              value={c.partnersEyebrow}
              onChange={(v) => update({ partnersEyebrow: v })}
            />
            <span className="h-px w-10 bg-white/40" />
          </div>
          <Editable
            as="h2"
            editing={editing}
            value={c.partnersTitle}
            onChange={(v) => update({ partnersTitle: v })}
            className="font-serif text-4xl leading-tight tracking-tight md:text-6xl"
          />
          <Editable
            as="p"
            editing={editing}
            multiline
            value={c.partnersBody}
            onChange={(v) => update({ partnersBody: v })}
            className="mx-auto mt-8 max-w-2xl text-lg leading-relaxed text-white/80"
          />

          <div className="mx-auto mt-12 max-w-3xl rounded-none border border-white/20 bg-white/[0.04] p-8 backdrop-blur-sm md:p-10">
            <div className="grid gap-6 md:grid-cols-2">
              <a
                href={`mailto:${c.email}`}
                className="group flex flex-col items-start rounded-none border border-white/20 bg-white px-6 py-5 text-left text-[color:var(--fc-ink)] transition hover:-translate-y-0.5"
              >
                <span className="text-[10px] uppercase tracking-[0.32em] text-[color:var(--fc-blue)]">
                  Email
                </span>
                <Editable
                  as="span"
                  editing={editing}
                  value={c.email}
                  onChange={(v) => update({ email: v })}
                  className="mt-1 font-serif text-lg"
                />
              </a>
              <a
                href={c.linkedin}
                target="_blank"
                rel="noreferrer"
                className="group flex flex-col items-start rounded-none border border-white/40 px-6 py-5 text-left transition hover:bg-white hover:text-[color:var(--fc-ink)]"
              >
                <span className="text-[10px] uppercase tracking-[0.32em] text-white/70 group-hover:text-[color:var(--fc-blue)]">
                  LinkedIn
                </span>
                <Editable
                  as="span"
                  editing={editing}
                  value={c.linkedin}
                  onChange={(v) => update({ linkedin: v })}
                  className="mt-1 truncate font-serif text-lg"
                />
              </a>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              {c.socials.map((s, i) => (
                <a
                  key={i}
                  href={s.href}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2 rounded-full border border-white/30 px-4 py-2 text-xs uppercase tracking-[0.24em] transition hover:border-white hover:bg-white hover:text-[color:var(--fc-ink)]"
                >
                  <Editable
                    as="span"
                    editing={editing}
                    value={s.label}
                    onChange={(v) => {
                      const next = [...c.socials];
                      next[i] = { ...next[i], label: v };
                      update({ socials: next });
                    }}
                  />
                  {editing && (
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        const url = window.prompt("Link URL", s.href);
                        if (url !== null) {
                          const next = [...c.socials];
                          next[i] = { ...next[i], href: url };
                          update({ socials: next });
                        }
                      }}
                      className="ml-1 text-[10px] opacity-70 hover:opacity-100"
                    >
                      (edit link)
                    </button>
                  )}
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-[color:var(--fc-ink)]/10 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-3 px-6 py-8 text-xs uppercase tracking-[0.24em] text-[color:var(--fc-ink)]/60 md:flex-row md:items-center md:px-10">
          <Editable
            as="span"
            editing={editing}
            value={c.footNote}
            onChange={(v) => update({ footNote: v })}
          />
          <span>Founder-led · Story-first · Globally minded</span>
        </div>
      </footer>
    </div>
  );
}
