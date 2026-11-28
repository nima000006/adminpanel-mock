import { useRef, useEffect, useState } from "react";

import { CalendarEvent } from "../types";
import { NowIndicator } from "./NowIndicator";
import { SimpleEventCard } from "./SimpleEventCard";
import { useDragSelection, DragSelection } from "../hooks/useDragSelection";
import { cn } from "../utils/cn";
import { isSameDay, generateTimeSlots, dateToString } from "../utils/date-helpers";
import {
  getTimePosition,
  calculateOverlapLayout,
  getEventLayoutStyle,
} from "../utils/event-layout";
import { isOfficialHoliday, getHolidayName } from "../utils/iranian-holidays";
import {
  PERSIAN_WEEKDAYS_SHORT,
  gregorianToPersian,
  englishToPersianNumbers,
} from "../utils/persian-date";

interface WeeklyViewProps {
  currentDate: Date;
  events: CalendarEvent[];
  getEventsForDate: (date: Date) => CalendarEvent[];
  onDateClick?: (date: Date) => void;
  onDayClick?: (date: Date) => void;
  onEventClick?: (event: CalendarEvent, clickedDate?: string) => void;
  onTimeSlotSelect?: (date: Date, startHour: number, endHour: number) => void;
  dayStartHour?: number;
}

export function WeeklyView({
  currentDate,
  getEventsForDate,
  onDateClick,
  onDayClick,
  onEventClick,
  onTimeSlotSelect,
  dayStartHour = 0,
}: WeeklyViewProps) {
  const today = new Date();

  const currentDayOfWeek = (currentDate.getDay() + 1) % 7;
  const weekStartGregorian = new Date(currentDate);
  weekStartGregorian.setDate(currentDate.getDate() - currentDayOfWeek);

  const weekDates = [];
  for (let i = 0; i < 7; i++) {
    const date = new Date(weekStartGregorian);
    date.setDate(weekStartGregorian.getDate() + i);
    weekDates.push(date);
  }

  const timeSlots = generateTimeSlots(dayStartHour);
  const HOUR_HEIGHT = 60;
  const TIME_SLOT_HEIGHT = 60;
  const containerRef = useRef<HTMLDivElement>(null);

  const [nowPosition, setNowPosition] = useState<number | null>(null);
  const [nowTime, setNowTime] = useState(() => new Date());

  useEffect(() => {
    const updatePosition = () => {
      const now = new Date();
      setNowTime(now);
      setNowPosition(getTimePosition(now, dayStartHour, HOUR_HEIGHT));
    };

    updatePosition();
    const interval = setInterval(updatePosition, 30000);
    return () => clearInterval(interval);
  }, [dayStartHour]);

  const handleDragComplete = (selection: DragSelection) => {
    onTimeSlotSelect?.(selection.startDate, selection.startHour, selection.endHour);
  };

  const {
    isDragging,
    dragSelection,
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
      <div className="bg-neutral-2 border-neutral-5 grid grid-cols-8 border-b">
        <div className="border-neutral-5 border-l" />
        {weekDates.map((date, index) => {
          const persianDate = gregorianToPersian(date);
          const isToday = isSameDay(date, today);
          const isHoliday = isOfficialHoliday(date);
          const holidayName = getHolidayName(date);
          const isFriday = index === 6;

          return (
            <div
              key={`weekday-${date.getTime()}`}
              className={cn(
                "border-neutral-5 flex h-[108px] cursor-pointer flex-col items-center justify-center gap-1 border-l px-2 py-4 text-center",
                (isFriday || isHoliday) && !isToday && "bg-dustred-1"
              )}
              tabIndex={0}
              role="button"
              aria-label={`${PERSIAN_WEEKDAYS_SHORT[index]} ${englishToPersianNumbers(persianDate.day.toString())}${holidayName ? ` - ${holidayName}` : ""}`}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  if (onDayClick) onDayClick(date);
                  else onDateClick?.(date);
                }
              }}
              onClick={() => {
                if (onDayClick) onDayClick(date);
                else onDateClick?.(date);
              }}
            >
              <span
                className={cn(
                  "w-full text-center text-sm font-medium",
                  isFriday || isHoliday ? "text-dustred-5" : "text-neutral-10"
                )}
              >
                {PERSIAN_WEEKDAYS_SHORT[index]}
              </span>

              <span
                className={cn(
                  "flex h-5 min-w-5 items-center justify-center text-sm font-medium",
                  isToday && "bg-neutral-10 text-neutral-1 rounded-full px-1.5",
                  !isToday && (isFriday || isHoliday) && "text-dustred-5",
                  !isToday && !isFriday && !isHoliday && "text-neutral-10"
                )}
              >
                {englishToPersianNumbers(persianDate.day.toString())}
              </span>

              {holidayName && (
                <span
                  className="bg-dustred-5 text-neutral-1 max-w-full truncate rounded-full px-2 text-[10px] leading-5"
                  title={holidayName}
                >
                  {holidayName}
                </span>
              )}
            </div>
          );
        })}
      </div>

      <div
        className="max-h-[600px] [scrollbar-width:none] overflow-auto [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
        dir="ltr"
      >
        <div
          className="grid grid-cols-8"
          dir="rtl"
          ref={containerRef}
          data-calendar-container
          onMouseMove={
            isDragging ? (e) => handleMouseMove(e, containerRef.current!) : undefined
          }
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseLeave}
        >
          <div className="border-neutral-5 border-l">
            {timeSlots.map((slot) => (
              <div
                key={slot}
                className="border-neutral-5 flex h-[60px] items-start justify-center border-b pt-1"
              >
                <span className="text-neutral-7 text-xs leading-none whitespace-nowrap">
                  {englishToPersianNumbers(slot)}
                </span>
              </div>
            ))}
          </div>

          {weekDates.map((date) => {
            const dayEvents = getEventsForDate(date);
            const dateStr = dateToString(date);
            const isToday = isSameDay(date, today);
            const isFriday = (date.getDay() + 1) % 7 === 6;
            const isHoliday = isOfficialHoliday(date);

            return (
              <div
                key={`day-${date.getTime()}`}
                className={cn(
                  "border-neutral-5 relative border-l",
                  (isFriday || isHoliday) && "bg-dustred-1/40"
                )}
              >
                {timeSlots.map((slot) => {
                  const hour = parseInt(slot.split(":")[0], 10);
                  return (
                    <div
                      key={slot}
                      className="border-neutral-5 hover:bg-primary-1/40 group relative h-[60px] cursor-pointer border-b"
                      tabIndex={0}
                      role="button"
                      aria-label={`${slot} - برای انتخاب کلیک کنید`}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          onDateClick?.(date);
                        }
                      }}
                      onMouseDown={(e) => {
                        handleMouseDown(e, date, hour, e.currentTarget);
                      }}
                      onClick={() => {
                        if (!isDragging) onDateClick?.(date);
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

                  {isDragging &&
                    dragSelection &&
                    dragSelection.startDate.getTime() === date.getTime() &&
                    dragPreview && (
                      <div
                        className="pointer-events-none absolute right-1 left-1 z-10"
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
                            right: `calc(${layout.left}% + 4px)`,
                            left: undefined,
                            width: `calc(${layout.width}% - ${layout.totalColumns > 1 ? 6 : 8}px)`,
                            minHeight: "30px",
                          }}
                        >
                          <SimpleEventCard
                            event={event}
                            onClick={() => onEventClick?.(event, dateStr)}
                            compact
                          />
                        </div>
                      );
                    });
                  })()}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
