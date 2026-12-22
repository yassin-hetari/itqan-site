"use client";

import { getLucideIcon } from "@/lib/icons";

interface LucideIconProps {
  name: string;
  className?: string;
  strokeWidth?: number;
}

export function LucideIcon({
  name,
  className = "w-5 h-5",
  strokeWidth = 1.9,
}: LucideIconProps) {
  const Icon = getLucideIcon(name);
  return <Icon className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
}
