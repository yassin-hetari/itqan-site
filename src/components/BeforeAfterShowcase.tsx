"use client";

import { useState, useRef, useCallback } from "react";
import { MoveHorizontal, Clock, Maximize2, MessageCircle } from "lucide-react";
import type { ShowcaseProject, SiteSettings } from "@/lib/data/types";
import { getWhatsAppHref } from "@/lib/contact";

interface BeforeAfterShowcaseProps {
  projects: ShowcaseProject[];
  settings: SiteSettings;
}

export function BeforeAfterShowcase({
  projects,
  settings,
}: BeforeAfterShowcaseProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [position, setPosition] = useState(50);
  const containerRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);

  const project = projects[activeIndex] ?? projects[0];

  const updateFromClientX = useCallback((clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    // Left-to-right visual ratio for intuitive physical drag
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.min(96, Math.max(4, pct)));
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    updateFromClientX(e.clientX);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  if (!project) return null;

  const waHref = getWhatsAppHref(
    settings.whatsapp,
    `السلام عليكم، شاهدت نموذج مشروع (${project.title}) على موقع ${settings.businessName} وأرغب في الاستفسار عن تنفيذ مشروع مماثل.`
  );

  return (
    <section
      id="projects"
      className="py-16 sm:py-24 bg-charcoal-deep text-ink-light"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <span className="inline-block text-sm font-extrabold text-amber-gold mb-2">
              نماذج أعمال وتحوّلات
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-white leading-tight mb-3">
              شاهد الفرق قبل وبعد التنفيذ
            </h2>
            <p className="text-base sm:text-lg text-ink-light-muted leading-relaxed">
              اسحب المؤشر يميناً أو يساراً (يعمل باللمس على الجوال وبالماوس على
              الكمبيوتر) لمقارنة مراحل العمل بالنتيجة النهائية.
            </p>
          </div>

          {/* Project Switcher */}
          <div className="flex flex-wrap gap-2">
            {projects.map((item, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveIndex(idx);
                    setPosition(50);
                  }}
                  className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-colors cursor-pointer border ${
                    isActive
                      ? "bg-amber-gold text-charcoal-deep border-amber-gold"
                      : "bg-charcoal-surface text-ink-light border-white/15 hover:border-amber-gold/60"
                  }`}
                >
                  {item.category} • {item.area}
                </button>
              );
            })}
          </div>
        </div>

        {/* Comparison Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Interactive Drag Slider */}
          <div className="lg:col-span-8">
            <div
              ref={containerRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className="relative aspect-[16/10] w-full rounded-2xl overflow-hidden select-none cursor-ew-resize border border-white/15 bg-charcoal-surface shadow-2xl touch-none"
            >
              {/* After Image (Full Base) */}
              <img
                src={project.afterImageUrl}
                alt={`${project.title} - ${project.afterLabel}`}
                draggable={false}
                className="absolute inset-0 w-full h-full object-cover pointer-events-none"
              />

              {/* Before Image (Clipped Overlay) */}
              <div
                className="absolute inset-0 overflow-hidden pointer-events-none"
                style={{
                  clipPath: `inset(0 ${100 - position}% 0 0)`,
                }}
              >
                <img
                  src={project.beforeImageUrl}
                  alt={`${project.title} - ${project.beforeLabel}`}
                  draggable={false}
                  className="absolute inset-0 w-full h-full object-cover"
                />
              </div>

              {/* Corner Labels */}
              <span className="absolute top-4 left-4 px-3.5 py-1.5 rounded-full bg-charcoal-deep/85 backdrop-blur-sm text-white text-xs sm:text-sm font-extrabold border border-white/15 pointer-events-none">
                {project.beforeLabel}
              </span>
              <span className="absolute top-4 right-4 px-3.5 py-1.5 rounded-full bg-amber-gold text-white text-xs sm:text-sm font-extrabold shadow-md pointer-events-none">
                {project.afterLabel}
              </span>

              {/* Divider Line & Handle */}
              <div
                className="absolute inset-y-0 w-0.5 bg-white shadow-[0_0_12px_rgba(0,0,0,0.65)] pointer-events-none"
                style={{ left: `${position}%` }}
              >
                <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-12 h-12 rounded-full bg-white text-charcoal-deep shadow-xl border-2 border-amber-gold flex items-center justify-center">
                  <MoveHorizontal className="w-5 h-5" />
                </div>
              </div>
            </div>

            {/* Accessible Range Control */}
            <div className="mt-4 flex items-center gap-4 px-1 dir-ltr">
              <span className="text-xs font-bold text-ink-light-muted shrink-0">
                {project.beforeLabel}
              </span>
              <input
                type="range"
                min={4}
                max={96}
                value={Math.round(position)}
                aria-label="مؤشر المقارنة بين قبل وبعد التنفيذ"
                onChange={(e) => setPosition(Number(e.target.value))}
                className="w-full accent-amber-gold cursor-pointer"
              />
              <span className="text-xs font-bold text-amber-gold shrink-0">
                {project.afterLabel}
              </span>
            </div>
          </div>

          {/* Project Details Card */}
          <div className="lg:col-span-4 bg-charcoal-surface border border-white/10 rounded-2xl p-6 sm:p-7">
            <span className="inline-block px-3 py-1 rounded-full bg-amber-gold/15 text-amber-gold text-xs font-bold mb-4">
              {project.category}
            </span>
            <h3 className="text-2xl font-black text-white leading-snug mb-3">
              {project.title}
            </h3>
            <p className="text-sm sm:text-base text-ink-light-muted leading-[1.85] mb-6">
              {project.summary}
            </p>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-3 mb-6">
              <div className="p-3.5 rounded-xl bg-charcoal-elevated border border-white/10">
                <div className="flex items-center gap-1.5 text-amber-gold text-xs font-bold mb-1">
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span>المساحة</span>
                </div>
                <span className="text-base font-extrabold text-white">
                  {project.area}
                </span>
              </div>
              <div className="p-3.5 rounded-xl bg-charcoal-elevated border border-white/10">
                <div className="flex items-center gap-1.5 text-amber-gold text-xs font-bold mb-1">
                  <Clock className="w-3.5 h-3.5" />
                  <span>مدة التنفيذ</span>
                </div>
                <span className="text-base font-extrabold text-white">
                  {project.duration}
                </span>
              </div>
            </div>

            {/* Scope Tags */}
            <div className="mb-7">
              <span className="block text-xs font-bold text-ink-light-muted mb-2.5">
                الأعمال المنفّذة:
              </span>
              <div className="flex flex-wrap gap-2">
                {project.scopeTags.map((tag) => (
                  <span
                    key={tag}
                    className="px-3 py-1 rounded-lg bg-charcoal-deep text-ink-light/90 border border-white/10 text-xs font-semibold"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-whatsapp text-white hover:bg-whatsapp-hover font-bold text-sm sm:text-base transition-colors"
            >
              <MessageCircle className="w-5 h-5" />
              <span>اطلب مشروعاً مشابهاً عبر واتساب</span>
            </a>

            <p className="mt-4 text-xs text-ink-light-muted/80 leading-relaxed">
              نماذج عرض توضيحية لمراحل التنفيذ والتسليم النهائي.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
