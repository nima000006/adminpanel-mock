import { useEffect } from "react";

import CustomSegmented from "@components/Renderers/CustomSegmented/CustomSegmented";

import { CalendarView } from "../types";

interface ViewSelectorProps {
  currentView: CalendarView;
  onViewChange: (view: CalendarView) => void;
}

const VIEW_OPTIONS: { label: string; value: CalendarView }[] = [
  { label: "روزانه", value: "daily" },
  { label: "هفتگی", value: "weekly" },
  { label: "ماهانه", value: "monthly" },
];

export function ViewSelector({ currentView, onViewChange }: ViewSelectorProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === "INPUT" || target.tagName === "TEXTAREA") {
        return;
      }

      if (e.altKey) {
        switch (e.key.toLowerCase()) {
          case "m":
            e.preventDefault();
            onViewChange("monthly");
            break;
          case "w":
            e.preventDefault();
            onViewChange("weekly");
            break;
          case "d":
            e.preventDefault();
            onViewChange("daily");
            break;
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onViewChange]);

  return (
    <div dir="ltr">
      <CustomSegmented
        className="multi-view-calendar-segmented"
        value={currentView}
        onChange={(value) => onViewChange(value as CalendarView)}
        options={VIEW_OPTIONS}
        aria-label="انتخاب نمای تقویم"
      />
    </div>
  );
}
