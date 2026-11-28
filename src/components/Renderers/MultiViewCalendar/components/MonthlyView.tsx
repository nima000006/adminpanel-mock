import { CalendarEvent } from "../types";
import { SimpleEventCard } from "./SimpleEventCard";
import { cn } from "../utils/cn";
import { isOfficialHoliday, getHolidayName } from "../utils/iranian-holidays";
import {
  PERSIAN_WEEKDAYS,
  PERSIAN_MONTHS,
  gregorianToPersian,
  englishToPersianNumbers,
  getPersianMonthDays,
  persianToGregorian,
} from "../utils/persian-date";

interface MonthlyViewProps {
  currentDate: Date;
  events: CalendarEvent[];
  getEventsForDate: (date: Date) => CalendarEvent[];
  onEventClick: (event: CalendarEvent, clickedDate?: string) => void;
  onDayClick?: (date: Date) => void;
}

export function MonthlyView({
  currentDate,
  getEventsForDate,
  onEventClick,
  onDayClick,
}: MonthlyViewProps) {
  const today = new Date();
  const persianDate = gregorianToPersian(currentDate);
  const todayPersian = gregorianToPersian(today);

  const firstDayOfMonth = persianToGregorian({ ...persianDate, day: 1 });
  const firstDayWeekday = (firstDayOfMonth.getDay() + 1) % 7;

  const daysInMonth = getPersianMonthDays(persianDate.year, persianDate.month);

  const prevMonth = persianDate.month === 1 ? 12 : persianDate.month - 1;
  const prevYear = persianDate.month === 1 ? persianDate.year - 1 : persianDate.year;
  const daysInPrevMonth = getPersianMonthDays(prevYear, prevMonth);

  const calendarDays: {
    date: Date;
    day: number;
    persianDate: { year: number; month: number; day: number };
    isCurrentMonth: boolean;
  }[] = [];

  for (let i = firstDayWeekday - 1; i >= 0; i--) {
    const day = daysInPrevMonth - i;
    const date = persianToGregorian({ year: prevYear, month: prevMonth, day });
    calendarDays.push({
      date,
      day,
      persianDate: { year: prevYear, month: prevMonth, day },
      isCurrentMonth: false,
    });
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const date = persianToGregorian({ ...persianDate, day });
    calendarDays.push({
      date,
      day,
      persianDate: { ...persianDate, day },
      isCurrentMonth: true,
    });
  }

  const nextMonth = persianDate.month === 12 ? 1 : persianDate.month + 1;
  const nextYear = persianDate.month === 12 ? persianDate.year + 1 : persianDate.year;
  const remainingDays = 42 - calendarDays.length;
  for (let day = 1; day <= remainingDays; day++) {
    const date = persianToGregorian({ year: nextYear, month: nextMonth, day });
    calendarDays.push({
      date,
      day,
      persianDate: { year: nextYear, month: nextMonth, day },
      isCurrentMonth: false,
    });
  }

  return (
    <div className="flex w-full flex-col gap-4" dir="rtl">
      <div className="grid grid-cols-7 gap-4">
        {PERSIAN_WEEKDAYS.map((weekday, index) => (
          <div
            key={weekday}
            className={cn(
              "flex h-10 items-center justify-center text-sm font-medium",
              index === 6 ? "text-dustred-5" : "text-neutral-10"
            )}
          >
            {weekday}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-4">
        {calendarDays.map((calendarDay, index) => {
          const isToday =
            calendarDay.persianDate.year === todayPersian.year &&
            calendarDay.persianDate.month === todayPersian.month &&
            calendarDay.persianDate.day === todayPersian.day;
          const dayEvents = getEventsForDate(calendarDay.date);
          const isHoliday = isOfficialHoliday(calendarDay.date);
          const holidayName = getHolidayName(calendarDay.date);
          const weekdayIndex = (calendarDay.date.getDay() + 1) % 7;
          const isFriday = weekdayIndex === 6;
          const isHighlighted = isFriday || isHoliday || isToday;

          return (
            <div
              key={index}
              className={cn(
                "flex min-h-[143px] cursor-pointer flex-col items-center gap-2 overflow-hidden rounded-2xl border border-solid p-2 transition-colors",
                !calendarDay.isCurrentMonth && "bg-neutral-3 border-neutral-3",
                calendarDay.isCurrentMonth &&
                  !isHighlighted &&
                  "border-neutral-3 bg-neutral-1",
                isHighlighted && "border-dustred-5 bg-dustred-1"
              )}
              role="button"
              tabIndex={0}
              aria-label={`${englishToPersianNumbers(calendarDay.day.toString())} ${PERSIAN_MONTHS[calendarDay.persianDate.month - 1]}${holidayName ? ` - ${holidayName}` : ""}`}
              onClick={() => onDayClick?.(calendarDay.date)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onDayClick?.(calendarDay.date);
                }
              }}
            >
              <span
                className={cn(
                  "text-sm font-bold",
                  !calendarDay.isCurrentMonth && "text-neutral-6",
                  calendarDay.isCurrentMonth && !isHighlighted && "text-neutral-8",
                  isHighlighted && "text-dustred-5"
                )}
              >
                {englishToPersianNumbers(calendarDay.day.toString())}
              </span>

              {isHoliday && holidayName && (
                <div className="bg-dustred-1 text-dustred-6 w-full truncate rounded px-1 py-0.5 text-center text-[10px]">
                  {holidayName}
                </div>
              )}

              <div className="flex w-full flex-col gap-1">
                {dayEvents.slice(0, 1).map((event) => {
                  const dateStr = `${calendarDay.date.getFullYear()}-${String(
                    calendarDay.date.getMonth() + 1
                  ).padStart(
                    2,
                    "0"
                  )}-${String(calendarDay.date.getDate()).padStart(2, "0")}`;

                  return (
                    <SimpleEventCard
                      key={event.id}
                      event={event}
                      onClick={(e) => {
                        e?.stopPropagation();
                        onEventClick(event, dateStr);
                      }}
                      showTime
                      compact
                      className="min-h-[60px]"
                    />
                  );
                })}

                {dayEvents.length > 1 && (
                  <p className="text-primary-6 m-0 text-center text-xs">
                    +{englishToPersianNumbers((dayEvents.length - 1).toString())} برنامه
                    دیگر
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
