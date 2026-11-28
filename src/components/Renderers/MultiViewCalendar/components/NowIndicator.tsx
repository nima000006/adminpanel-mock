import { englishToPersianNumbers } from "../utils/persian-date";

interface NowIndicatorProps {
  top: number;
  /** Show current time badge (daily view style) */
  showTimeBadge?: boolean;
  currentTime?: Date;
}

export function NowIndicator({
  top,
  showTimeBadge = true,
  currentTime = new Date(),
}: NowIndicatorProps) {
  const timeLabel = englishToPersianNumbers(
    `${currentTime.getHours().toString().padStart(2, "0")}:${currentTime
      .getMinutes()
      .toString()
      .padStart(2, "0")}`
  );

  return (
    <div
      className="pointer-events-none absolute right-0 left-0 z-30"
      style={{ top: `${top}px` }}
      aria-hidden
    >
      <div className="bg-dustred-5 relative h-0.5 w-full shadow-sm">
        {showTimeBadge && (
          <span className="bg-dustred-5 absolute top-1/2 left-0 z-10 -translate-y-1/2 rounded-full px-2 py-0.5 text-[10px] font-bold whitespace-nowrap text-white shadow-md">
            {timeLabel}
          </span>
        )}
        <span className="border-dustred-5 absolute top-1/2 -right-1.5 z-10 h-3 w-3 -translate-y-1/2 rounded-full border-2 bg-white shadow-sm" />
      </div>
    </div>
  );
}
