import { useRef, useEffect, useState } from "react";

import { CalendarEvent } from "../types";
import { NowIndicator } from "./NowIndicator";
import { SimpleEventCard } from "./SimpleEventCard";
import { useDragSelection, DragSelection } from "../hooks/useDragSelection";
import { cn } from "../utils/cn";
import { generateTimeSlots, isSameDay, dateToString } from "../utils/date-helpers";
import {
  getTimePosition,
  calculateOverlapLayout,
  getEventLayoutStyle,
} from "../utils/event-layout";
import { isOfficialHoliday, getHolidayName } from "../utils/iranian-holidays";
import {
  PERSIAN_WEEKDAYS,
  gregorianToPersian,
  englishToPersianNumbers,
} from "../utils/persian-date";

interface DailyViewProps {
  currentDate: Date;
  events: CalendarEvent[];
  getEventsForDate: (date: Date) => CalendarEvent[];
  onDateClick?: (date: Date) => void;
  onEventClick?: (event: CalendarEvent, clickedDate?: string) => void;
  onTimeSlotSelect?: (date: Date, startHour: number, endHour: number) => void;
  dayStartHour?: number;
}

export function DailyView({
  currentDate,
  getEventsForDate,
  onDateClick,
  onEventClick,
  onTimeSlotSelect,
  dayStartHour = 0,
}: DailyViewProps) {
  const today = new Date();
  const persianDate = gregorianToPersian(currentDate);
  const dayEvents = getEventsForDate(currentDate);
  const timeSlots = generateTimeSlots(dayStartHour);
  const isToday = isSameDay(currentDate, today);
  const dayOfWeek = (currentDate.getDay() + 1) % 7;
  const isFriday = dayOfWeek === 6;
  const isHoliday = isOfficialHoliday(currentDate);
  const holidayName = getHolidayName(currentDate);
  const isHolidayDay = isHoliday || isFriday;
  const dateStr = dateToString(currentDate);

  const HOUR_HEIGHT = 60;
  const TIME_SLOT_HEIGHT = 60;
  const containerRef = useRef<HTMLDivElement>(null);

  const [nowPosition, setNowPosition] = useState<number | null>(null);
  const [nowTime, setNowTime] = useState(() => new Date());

  useEffect(() => {
    if (!isToday) {
      setNowPosition(null);
      return;
    }

    const updatePosition = () => {
      const now = new Date();
      setNowTime(now);
      setNowPosition(getTimePosition(now, dayStartHour, HOUR_HEIGHT));
    };

    updatePosition();
    const interval = setInterval(updatePosition, 30000);
    return () => clearInterval(interval);
  }, [isToday, dayStartHour]);

  const handleDragComplete = (selection: DragSelection) => {
    onTimeSlotSelect?.(selection.startDate, selection.startHour, selection.endHour);
  };

  const {
    isDragging,
    dragPreview,
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
    handleMouseLeave,
  } = useDragSelection({
    onDragComplete: handleDragComplete,
    timeSlotHeight: TIME_SLOT_HEIGHT,
    hourHeight: HOUR_HEIGHT,
    dayStartHour,
  });

  return (
    <div
      className="border-neutral-5 bg-neutral-1 overflow-hidden rounded-[10px] border shadow-sm"
      dir="rtl"
    >
      <div
        className={cn(
          "border-neutral-5 flex min-h-[108px] items-center border-b",
          isHolidayDay ? "bg-dustred-1" : "bg-neutral-2"
        )}
      >
        {/* First in RTL = physical right → aligns with body time column */}
        <div className="border-neutral-5 h-[108px] w-[72px] shrink-0 border-l" />
        <div className="flex min-w-0 flex-1 flex-col items-center justify-center gap-1 px-4 py-4">
          <span
            className={cn(
              "text-sm font-medium",
              isHolidayDay ? "text-dustred-5" : "text-neutral-10"
            )}
          >
            {PERSIAN_WEEKDAYS[dayOfWeek]}
          </span>
          <span
            className={cn(
              "text-sm font-medium",
              isHolidayDay ? "text-dustred-5" : "text-neutral-10"
            )}
          >
            {englishToPersianNumbers(persianDate.day.toString())}
          </span>
          <div className="flex flex-wrap items-center justify-center gap-1">
            {isToday && (
              <span className="bg-neutral-10 text-neutral-1 rounded-full px-2 text-sm leading-5 font-medium">
                امروز
              </span>
            )}
            {isHoliday && holidayName && (
              <span className="bg-dustred-5 text-neutral-1 rounded-full px-2 text-sm leading-5 font-medium">
                {holidayName}
              </span>
            )}
          </div>
        </div>
      </div>

      <div
        className="max-h-[600px] [scrollbar-width:none] overflow-auto [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
        dir="ltr"
      >
        <div
          className={cn("flex", isHolidayDay && "bg-dustred-1/40")}
          dir="rtl"
          ref={containerRef}
          data-calendar-container
          onMouseMove={
            isDragging ? (e) => handleMouseMove(e, containerRef.current!) : undefined
          }
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseLeave}
        >
          {/* Time column (RTL first → physical right) */}
          <div className="border-neutral-5 w-[72px] shrink-0 border-l">
            {timeSlots.map((slot) => (
              <div
                key={slot}
                className="border-neutral-5 flex h-[60px] items-start justify-center border-b pt-1"
                aria-hidden
              >
                <span className="text-neutral-7 text-xs leading-none whitespace-nowrap">
                  {englishToPersianNumbers(slot)}
                </span>
              </div>
            ))}
          </div>

          {/* Day grid */}
          <div className="relative min-w-0 flex-1">
            {timeSlots.map((slot) => {
              const hour = parseInt(slot.split(":")[0], 10);
              return (
                <div
                  key={slot}
                  className="border-neutral-5 hover:bg-primary-1/40 group relative cursor-pointer border-b"
                  style={{ height: "60px" }}
                  tabIndex={0}
                  role="button"
                  aria-label={`${slot} - برای انتخاب کلیک کنید`}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onDateClick?.(currentDate);
                    }
                  }}
                  onMouseDown={(e) => {
                    handleMouseDown(e, currentDate, hour, e.currentTarget);
                  }}
                  onClick={() => {
                    if (!isDragging) onDateClick?.(currentDate);
                  }}
                >
                  <div className="bg-neutral-5/30 absolute inset-x-0 top-1/4 h-px" />
                  <div className="bg-neutral-5/50 absolute inset-x-0 top-1/2 h-px" />
                  <div className="bg-neutral-5/30 absolute inset-x-0 top-3/4 h-px" />
                </div>
              );
            })}

            <div className="pointer-events-none absolute inset-0">
              {isToday && nowPosition !== null && nowPosition >= 0 && (
                <NowIndicator top={nowPosition} currentTime={nowTime} showTimeBadge />
              )}

              {isDragging && dragPreview && (
                <div
                  className="pointer-events-none absolute right-2 left-2 z-10"
                  style={{
                    top: `${dragPreview.top}px`,
                    height: `${dragPreview.height}px`,
                  }}
                >
                  <div className="border-primary-4 bg-primary-1/70 h-full w-full rounded-[10px] border-2 border-dashed" />
                </div>
              )}

              {(() => {
                const eventLayouts = calculateOverlapLayout(
                  dayEvents.map((e) => ({
                    id: e.id,
                    startTime: e.startTime,
                    endTime: e.endTime,
                  })),
                  dayStartHour,
                  HOUR_HEIGHT
                );

                return dayEvents.map((event) => {
                  const layout = eventLayouts.get(event.id);
                  if (!layout) return null;

                  const style = getEventLayoutStyle(layout);

                  return (
                    <div
                      key={event.id}
                      className="pointer-events-auto"
                      style={{
                        ...style,
                        right: `calc(${layout.left}% + 8px)`,
                        left: undefined,
                        width: `calc(${layout.width}% - ${layout.totalColumns > 1 ? 12 : 16}px)`,
                        minHeight: "40px",
                      }}
                    >
                      <SimpleEventCard
                        event={event}
                        onClick={() => onEventClick?.(event, dateStr)}
                        showTime
                      />
                    </div>
                  );
                });
              })()}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
