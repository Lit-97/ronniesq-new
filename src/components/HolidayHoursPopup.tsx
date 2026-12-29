"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import NewYearFireworks from "@/components/NewYearFireworks";
import "@/styles/new-year-popup.css";

// Starts immediately for New Year's week and disappears automatically on January 3.
// Both times are in Ronnie's Q's Central Standard Time (UTC-6).
const POPUP_KEY = "ronniesq-new-year-hours-popup-2026-2027";
const START_AT = new Date("2026-12-28T00:00:00-06:00").getTime();
const END_AT = new Date("2027-01-03T00:00:00-06:00").getTime();

const specialHours = [
  { label: "Tues, Dec 29", hours: "CLOSED" },
  { label: "Wed, Dec 30", hours: "10:30 AM – 7:00 PM" },
  { label: "Thurs, Dec 31", hours: "10:30 AM – 2:00 PM" },
  { label: "Fri, Jan 1 – Sat, Jan 2", hours: "CLOSED" },
];

export default function HolidayHoursPopup() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const now = Date.now();
    if (
      !pathname ||
      pathname.startsWith("/admin") ||
      now < START_AT ||
      now >= END_AT
    ) {
      setIsOpen(false);
      return;
    }

    setIsOpen(window.sessionStorage.getItem(POPUP_KEY) !== "dismissed");

    // If the page stays open across the end date, hide the notice automatically.
    const expirationTimer = window.setTimeout(() => setIsOpen(false), END_AT - now);
    return () => window.clearTimeout(expirationTimer);
  }, [pathname]);

  useEffect(() => {
    if (!isOpen) return;

    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        window.sessionStorage.setItem(POPUP_KEY, "dismissed");
        setIsOpen(false);
        return;
      }

      if (event.key !== "Tab") return;
      const focusable = cardRef.current?.querySelectorAll<HTMLElement>(
        "button:not([disabled]), a[href]",
      );
      if (!focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
      previousFocus?.focus();
    };
  }, [isOpen]);

  const dismiss = () => {
    window.sessionStorage.setItem(POPUP_KEY, "dismissed");
    setIsOpen(false);
  };

  if (!isOpen || pathname?.startsWith("/admin")) return null;

  return (
    <div
      className="new-year-popup"
      role="dialog"
      aria-modal="true"
      aria-labelledby="new-year-popup-title"
      aria-describedby="new-year-popup-description"
    >
      <button
        type="button"
        className="new-year-popup__backdrop"
        onClick={dismiss}
        aria-label="Close New Year hours notice"
        tabIndex={-1}
      />

      <div className="new-year-popup__card" ref={cardRef}>
        <div className="new-year-popup__scene" aria-hidden="true">
          <div className="new-year-popup__skyline" />
          <NewYearFireworks />
        </div>

        <button
          ref={closeButtonRef}
          type="button"
          className="new-year-popup__close"
          aria-label="Close New Year hours notice"
          onClick={dismiss}
        >
          ×
        </button>

        <div className="new-year-popup__content">
          <p className="new-year-popup__eyebrow">Ronnie&apos;s Q New Year Notice</p>
          <h2 className="new-year-popup__title" id="new-year-popup-title">
            Please check our New Year hours
          </h2>
          <div className="new-year-popup__flourish" aria-hidden="true" />
          <p className="new-year-popup__text" id="new-year-popup-description">
            Planning BBQ for the New Year? Please check our special holiday hours
            and plan ahead for pickup.
          </p>

          <div className="new-year-popup__hours" aria-label="New Year week hours">
            {specialHours.map((day) => (
              <div className="new-year-popup__hours-row" key={day.label}>
                <span>{day.label}</span>
                <strong>{day.hours}</strong>
              </div>
            ))}
          </div>

          <div className="new-year-popup__actions">
            <a
              className="new-year-popup__action new-year-popup__action--primary"
              href="/contact"
              onClick={dismiss}
            >
              View Holiday Hours <span aria-hidden="true">›</span>
            </a>
            <button
              type="button"
              className="new-year-popup__action new-year-popup__action--secondary"
              onClick={dismiss}
            >
              Got It
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
