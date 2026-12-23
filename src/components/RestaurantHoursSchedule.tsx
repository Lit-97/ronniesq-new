
"use client";

import { useEffect, useState } from "react";

import type {
  CalendarHoursDay,
  HoursMode,
  RestaurantHoursCalendar,
} from "@/lib/restaurant-hours-calendar";

type Props = {
  calendar: RestaurantHoursCalendar;
  layout?: "compact" | "full";
  showOpenPrefix?: boolean;
};

function getCompactDays(
  days: CalendarHoursDay[],
): CalendarHoursDay[] {
  const grouped: CalendarHoursDay[] = [];

  let index = 0;

  while (index < days.length) {
    const current = days[index];

    if (
      !current.isOpen ||
      !current.opensAt ||
      !current.closesAt
    ) {
      index++;
      continue;
    }

    let end = index;

    while (
      end + 1 < days.length &&
      days[end + 1].isOpen &&
      days[end + 1].opensAt === current.opensAt &&
      days[end + 1].closesAt === current.closesAt
    ) {
      end++;
    }

    grouped.push({
      ...current,
      key: `${current.key}-${days[end].key}`,
      label:
        index === end
          ? current.label
          : `${current.label} - ${days[end].label}`,
      hoursText: current.hoursText.replace(" to ", " - "),
      isSpecial: false,
    });

    index = end + 1;
  }

  return grouped.length
    ? grouped
    : [
      {
        key: "all-closed",
        label: "Regular hours",
        hoursText: "Currently closed",
        isOpen: false,
        opensAt: null,
        closesAt: null,
        isSpecial: false,
      },
    ];
}

export default function RestaurantHoursSchedule({
  calendar,
  layout = "full",
  showOpenPrefix = false,
}: Props) {
  const [selected, setSelected] =
    useState<HoursMode>(calendar.mode);

  useEffect(() => {
    setSelected(calendar.mode);
  }, [calendar.mode, calendar.weekStart]);

  const showingSpecial =
    calendar.mode === "special" &&
    selected === "special";

  const showingCompact =
    layout === "compact" && !showingSpecial;

  const days = showingSpecial
    ? calendar.specialDays
    : showingCompact
      ? getCompactDays(calendar.regularDays)
      : calendar.regularDays;

  return (
    <section
      className={`ronnie-hours${showingCompact ? " ronnie-hours--compact" : ""
        }`}
      aria-label="Restaurant hours"
    >
      {calendar.mode === "special" && (
        <div
          className="ronnie-hours__toggle"
          role="group"
          aria-label="Select hours schedule"
        >
          <button
            type="button"
            className={showingSpecial ? "is-active" : ""}
            aria-pressed={showingSpecial}
            onClick={() => setSelected("special")}
          >
            Special Hours
          </button>

          <button
            type="button"
            className={!showingSpecial ? "is-active" : ""}
            aria-pressed={!showingSpecial}
            onClick={() => setSelected("regular")}
          >
            Regular Hours
          </button>
        </div>
      )}

      {calendar.mode === "special" && (
        <h3 className="ronnie-hours__title">
          {showingSpecial ? "Special Hours" : "Regular Hours"}
        </h3>
      )}

      {showingSpecial && (
        <p className="ronnie-hours__range">
          {calendar.weekLabel}
        </p>
      )}

      <div
        className="ronnie-hours__days"
        aria-live="polite"
        aria-atomic="true"
      >
        {days.map((day) => (
          <div
            className={`ronnie-hours__row${day.isSpecial ? " is-special" : ""
              }`}
            key={day.key}
          >
            <span>
              {showingCompact && showOpenPrefix && day.isOpen
                ? `Open ${day.label}`
                : day.label}
            </span>

            <strong
              className={
                day.isOpen ? undefined : "is-closed"
              }
            >
              {day.hoursText}
            </strong>
          </div>
        ))}
      </div>
    </section>
  );
}
