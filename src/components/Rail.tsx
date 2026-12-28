"use client";

import { useEffect, useState } from "react";
import { CalendarIcon, EyeIcon, FootprintsIcon, GridIcon, MoonIcon, StarIcon, WavesIcon } from "./icons";

const SECTIONS = [
  { id: "overview", label: "總覽", en: "Overview", Icon: GridIcon },
  { id: "tide", label: "潮汐", en: "Tide", Icon: WavesIcon },
  { id: "visibility", label: "能見度", en: "Visibility", Icon: EyeIcon },
  { id: "stargazing", label: "觀星", en: "Stars", Icon: StarIcon },
  { id: "tombolo", label: "沙洲", en: "Tombolo", Icon: FootprintsIcon },
  { id: "festivals", label: "節日", en: "Festivals", Icon: CalendarIcon },
  { id: "outlook", label: "九晚", en: "9 Nights", Icon: MoonIcon },
];

export default function Rail() {
  const [active, setActive] = useState("overview");

  useEffect(() => {
    const targets = SECTIONS.map((section) => document.getElementById(section.id)).filter(
      (element): element is HTMLElement => element !== null,
    );
    if (targets.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-40% 0px -50% 0px", threshold: [0, 0.2, 0.6] },
    );
    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <nav aria-label="章節" className="sticky top-20 hidden self-start lg:block">
        <div className="glass flex w-[88px] flex-col gap-1 rounded-3xl p-2 xl:w-[100px]">
          {SECTIONS.map(({ id, label, en, Icon }) => {
            const isActive = active === id;
            return (
              <a
                key={id}
                href={`#${id}`}
                aria-current={isActive ? "true" : undefined}
                className={`focus-ring group flex flex-col items-center gap-1 rounded-2xl px-1 py-2.5 text-center transition ${
                  isActive
                    ? "bg-amber-400/[0.12] text-amber-200 ring-1 ring-amber-300/25"
                    : "text-slate-400 hover:bg-white/[0.05] hover:text-slate-100"
                }`}
              >
                <Icon size={19} className={isActive ? "text-amber-300" : "text-slate-400 group-hover:text-teal-200"} />
                <span className="text-[11px] font-medium leading-none">{label}</span>
                <span className="text-[8.5px] uppercase tracking-[0.12em] text-slate-500">{en}</span>
              </a>
            );
          })}
        </div>
      </nav>

      <nav aria-label="章節" className="sticky top-0 z-30 -mx-4 mb-1 w-[calc(100%+2rem)] max-w-[100vw] overflow-hidden lg:hidden">
        <div className="no-scrollbar flex w-full gap-1.5 overflow-x-auto border-b border-white/5 bg-[#070b18]/[0.85] px-4 py-2 backdrop-blur-xl">
          {SECTIONS.map(({ id, label, Icon }) => {
            const isActive = active === id;
            return (
              <a
                key={id}
                href={`#${id}`}
                aria-current={isActive ? "true" : undefined}
                className={`focus-ring flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11.5px] transition ${
                  isActive
                    ? "border-amber-300/40 bg-amber-400/[0.15] text-amber-100"
                    : "border-white/10 bg-white/[0.03] text-slate-300"
                }`}
              >
                <Icon size={14} className={isActive ? "text-amber-300" : "text-slate-400"} />
                {label}
              </a>
            );
          })}
        </div>
      </nav>
    </>
  );
}
