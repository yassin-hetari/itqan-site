"use client";

import { useState, useMemo } from "react";
import { ICON_REGISTRY } from "@/lib/icons";

interface IconPickerProps {
  value: string;
  onChange: (name: string) => void;
}

export function IconPicker({ value, onChange }: IconPickerProps) {
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim();
    if (!q) return ICON_REGISTRY;
    return ICON_REGISTRY.filter(
      (item) =>
        item.label.includes(q) ||
        item.group.includes(q) ||
        item.name.toLowerCase().includes(q.toLowerCase())
    );
  }, [search]);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <label className="text-sm font-bold text-ink-primary">
          اختيار أيقونة الخدمة *
        </label>
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="ابحث عن أيقونة..."
          className="px-3 py-1.5 rounded-lg border border-stone-border bg-off-white text-xs focus:outline-none focus:ring-2 focus:ring-amber-gold w-40"
        />
      </div>

      <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 max-h-56 overflow-y-auto p-2 rounded-xl border border-stone-border bg-off-white/60">
        {filtered.map(({ name, label, Icon }) => {
          const selected = value === name;
          return (
            <button
              key={name}
              type="button"
              onClick={() => onChange(name)}
              title={label}
              className={`flex flex-col items-center justify-center gap-1 p-2.5 rounded-xl border text-[11px] font-bold transition-all cursor-pointer ${
                selected
                  ? "bg-charcoal-deep text-amber-gold border-charcoal-deep shadow-sm"
                  : "bg-white text-ink-primary border-stone-border hover:border-amber-gold"
              }`}
            >
              <Icon className="w-5 h-5 shrink-0" />
              <span className="truncate max-w-full leading-tight">
                {label.split(" ")[0]}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
