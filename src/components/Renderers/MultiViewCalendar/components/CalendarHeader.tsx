import { useMemo, useEffect } from "react";

import { IoChevronBackOutline, IoChevronForwardOutline } from "react-icons/io5";
import { LuSettings } from "react-icons/lu";

import CustomButton from "@components/CustomInputs/CustomButton/CustomButton";

import { CalendarView } from "../types";
import { ViewSelector } from "./ViewSelector";
import {
  PERSIAN_MONTHS,
  englishToPersianNumbers,
  formatPersianDate,
  gregorianToPersian,
} from "../utils/persian-date";

interface CalendarHeaderProps {
  currentDate: Date;
  view: CalendarView;
  onPrevious: () => void;
  onNext: () => void;
  onToday: () => void;
  onViewChange: (view: CalendarView) => void;
  showTodayButton?: boolean;
  onSettingsClick?: () => void;
  showSettingsButton?: boolean;
}

export function CalendarHeader({
  currentDate,
  view,
  onPrevious,
  onNext,
  onToday,
  onViewChange,
  showTodayButton = true,
  onSettingsClick,
  showSettingsButton = true,
}: CalendarHeaderProps) {
  const persianDate = gregorianToPersian(currentDate);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === "INPUT" || target.tagName === "TEXTAREA") {
        return;
      }

      switch (e.key) {
        case "ArrowLeft":
          e.preventDefault();
          onPrevious();
          break;
        case "ArrowRight":
          e.preventDefault();
          onNext();
          break;
        case "t":
        case "T":
          if (!e.ctrlKey && !e.metaKey && !e.altKey) {
            e.preventDefault();
            onToday();
          }
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onNext, onPrevious, onToday]);

  const dateLabel = useMemo(() => {
    if (view === "daily") {
      return formatPersianDate(persianDate);
    }
    return `${PERSIAN_MONTHS[persianDate.month - 1]} ${englishToPersianNumbers(
      persianDate.year.toString()
    )}`;
  }, [persianDate, view]);

  const navLabels =
    view === "daily"
      ? { prev: "روز قبل", next: "روز بعد" }
      : view === "weekly"
        ? { prev: "هفته قبل", next: "هفته بعد" }
        : { prev: "ماه قبل", next: "ماه بعد" };

  return (
    <div className="flex h-10 w-full items-center justify-between gap-4" dir="rtl">
      <h2 className="text-neutral-13 m-0 shrink-0 text-2xl font-medium whitespace-nowrap">
        {dateLabel}
      </h2>

      {/* Keep Figma control order (LTR): Settings → View → Nav */}
      <div className="flex flex-wrap items-center gap-4" dir="ltr">
        {showSettingsButton && (
          <CustomButton
            type="default"
            icon={<LuSettings size={16} />}
            iconPlacement="end"
            onClick={onSettingsClick}
            className="h-8!"
          >
            تنظیمات تقویم
          </CustomButton>
        )}

        <ViewSelector currentView={view} onViewChange={onViewChange} />

        <div className="flex items-center gap-2">
          <CustomButton
            type="default"
            aria-label={navLabels.prev}
            title={navLabels.prev}
            onClick={onPrevious}
            className="flex! h-8! w-8! min-w-8! items-center justify-center p-0!"
          >
            <IoChevronBackOutline size={20} />
          </CustomButton>

          {showTodayButton && (
            <CustomButton
              type="default"
              onClick={onToday}
              className="h-8!"
              aria-label="برو به امروز (T)"
            >
              امروز
            </CustomButton>
          )}

          <CustomButton
            type="default"
            aria-label={navLabels.next}
            title={navLabels.next}
            onClick={onNext}
            className="flex! h-8! w-8! min-w-8! items-center justify-center p-0!"
          >
            <IoChevronForwardOutline size={20} />
          </CustomButton>
        </div>
      </div>
    </div>
  );
}
