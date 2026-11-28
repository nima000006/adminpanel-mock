import React from "react";

import { CalendarEvent } from "../types";
import { cn } from "../utils/cn";
import { englishToPersianNumbers } from "../utils/persian-date";

interface SimpleEventCardProps {
  event: CalendarEvent;
  onClick?: (e: React.MouseEvent) => void;
  showTime?: boolean;
  compact?: boolean;
  className?: string;
  showBadge?: boolean;
}

type TagStyle = { bg: string; border: string; text: string };

const MEAL_TAG_STYLES: Record<string, TagStyle> = {
  صبحانه: {
    bg: "var(--primary-1)",
    border: "var(--primary-4)",
    text: "var(--primary-6)",
  },
  ناهار: {
    bg: "var(--yellow-1)",
    border: "var(--yellow-3)",
    text: "var(--yellow)",
  },
  شام: {
    bg: "var(--green-1)",
    border: "var(--green-3)",
    text: "var(--green-6)",
  },
  سحری: {
    bg: "var(--dustred-1)",
    border: "var(--dustred-2)",
    text: "var(--dustred-6)",
  },
  افطاری: {
    bg: "var(--dustred-1)",
    border: "var(--dustred-2)",
    text: "var(--dustred-6)",
  },
};

const DEFAULT_TAG: TagStyle = {
  bg: "var(--primary-1)",
  border: "var(--primary-4)",
  text: "var(--primary-6)",
};

function getTagStyle(title?: string): TagStyle {
  if (!title) return DEFAULT_TAG;
  const match = Object.keys(MEAL_TAG_STYLES).find((key) => title.includes(key));
  return match ? MEAL_TAG_STYLES[match] : DEFAULT_TAG;
}

function resolveColorToRgba(color: string, alpha: number): string {
  if (color.startsWith("var(")) {
    return color;
  }

  const normalized = color.replace("#", "");
  const full =
    normalized.length === 3
      ? normalized
          .split("")
          .map((c) => c + c)
          .join("")
      : normalized;

  if (full.length !== 6 || Number.isNaN(parseInt(full, 16))) {
    return color;
  }

  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function SimpleEventCard({
  event,
  onClick,
  showTime = true,
  compact = false,
  className = "",
}: SimpleEventCardProps) {
  const eventColor = event.color || "var(--teal-6)";
  const tagStyle = getTagStyle(event.title);
  const start = englishToPersianNumbers(event.startTime);
  const end = englishToPersianNumbers(event.endTime);
  const isCssVar = eventColor.startsWith("var(");

  return (
    <div
      dir="rtl"
      className={cn(
        "relative flex h-full w-full cursor-pointer flex-col overflow-hidden rounded-[10px] border border-solid p-2 transition-shadow",
        "focus-visible:ring-primary-4 hover:shadow-md focus:outline-none focus-visible:ring-2",
        className
      )}
      style={{
        borderColor: isCssVar ? eventColor : resolveColorToRgba(eventColor, 0.45),
        backgroundImage: isCssVar
          ? `linear-gradient(155deg, color-mix(in srgb, ${eventColor} 25%, transparent) 0%, color-mix(in srgb, ${eventColor} 20%, transparent) 100%)`
          : `linear-gradient(155deg, ${resolveColorToRgba(eventColor, 0.25)} 0%, ${resolveColorToRgba(eventColor, 0.2)} 100%)`,
        boxShadow: isCssVar
          ? `0px 4px 16px -4px color-mix(in srgb, ${eventColor} 35%, transparent)`
          : `0px 4px 16px -4px ${resolveColorToRgba(eventColor, 0.35)}`,
      }}
      onClick={onClick}
      role="button"
      tabIndex={0}
      aria-label={`${event.title || "رویداد"} از ${start} تا ${end}`}
      title={`${event.title || "بدون عنوان"} (${start} - ${end})`}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick?.(e as unknown as React.MouseEvent);
        }
      }}
    >
      <div
        className={cn(
          "relative z-10 flex w-full flex-col items-start",
          compact ? "gap-1" : "gap-2"
        )}
      >
        <span
          className="inline-flex min-h-5 items-center justify-center rounded px-1 text-sm whitespace-nowrap"
          style={{
            backgroundColor: tagStyle.bg,
            border: `1px solid ${tagStyle.border}`,
            color: tagStyle.text,
          }}
        >
          {event.title || "بدون عنوان"}
        </span>

        {showTime && (
          <div
            className={cn(
              "flex w-full flex-row items-center justify-start gap-1",
              compact ? "text-[11px]" : "text-xs"
            )}
          >
            <span className="text-neutral-9 shrink-0 whitespace-nowrap">ساعت تحویل</span>
            <span
              dir="ltr"
              className="text-neutral-12 shrink-0 overflow-hidden text-ellipsis whitespace-nowrap"
            >
              {start} - {end}
            </span>
          </div>
        )}

        {(event.meta || (!compact && event.description)) && (
          <p
            className={cn(
              "text-neutral-12 m-0 w-full overflow-hidden text-start text-ellipsis whitespace-nowrap",
              compact ? "text-[11px]" : "text-xs"
            )}
          >
            {event.meta || event.description}
          </p>
        )}
      </div>
    </div>
  );
}
