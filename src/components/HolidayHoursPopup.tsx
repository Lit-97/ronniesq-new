"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

const POPUP_KEY = "ronniesq-holiday-hours-popup-2026";
const START_AT = new Date("2026-12-22T00:00:00-06:00").getTime();
const END_AT = new Date("2026-12-26T23:59:59-06:00").getTime();

function isWithinHolidayWindow() {
  const now = Date.now();
  return now >= START_AT && now <= END_AT;
}

export default function HolidayHoursPopup() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!pathname || pathname.startsWith("/admin") || !isWithinHolidayWindow()) {
      setIsOpen(false);
      return;
    }

    setIsOpen(window.sessionStorage.getItem(POPUP_KEY) !== "dismissed");
  }, [pathname]);

  useEffect(() => {
    if (!isOpen) return;

    const originalOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement as HTMLElement | null;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const handleKeydown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        window.sessionStorage.setItem(POPUP_KEY, "dismissed");
        setIsOpen(false);
      }
    };

    document.addEventListener("keydown", handleKeydown);
    return () => {
      document.body.style.overflow = originalOverflow;
      document.removeEventListener("keydown", handleKeydown);
      previousFocus?.focus();
    };
  }, [isOpen]);

  const handleClose = () => {
    window.sessionStorage.setItem(POPUP_KEY, "dismissed");
    setIsOpen(false);
  };

  if (!isOpen || pathname?.startsWith("/admin")) return null;

  return (
    <div
      className="holiday-popup"
      role="dialog"
      aria-modal="true"
      aria-labelledby="holiday-popup-title"
      aria-describedby="holiday-popup-description"
    >
      <button
        type="button"
        className="holiday-popup__backdrop"
        aria-label="Close holiday notice"
        onClick={handleClose}
      />

      <div className="holiday-popup__card">
        {/* Decorative artwork, with real buttons and editable hours below. */}
        <img
          src="/images/ronniesq_holiday_realistic_garland.png"
          className="holiday-popup__garland"
          alt=""
          aria-hidden="true"
        />

        <div className="holiday-popup__snow" aria-hidden="true">
          {Array.from({ length: 24 }, (_, index) => {
            const duration = 12 + (index % 7);
            return (
              <span
                key={index}
                style={{
                  left: `${(index * 37) % 97}%`,
                  fontSize: `${12 + (index % 4) * 4}px`,
                  animationDuration: `${duration}s`,
                  animationDelay: `${-((index + 1) / 24) * duration}s`,
                }}
              >
                {index % 3 === 0 ? "❄" : index % 3 === 1 ? "❅" : "❆"}
              </span>
            );
          })}
        </div>

        <button
          ref={closeButtonRef}
          type="button"
          className="holiday-popup__close"
          aria-label="Close holiday notice"
          onClick={handleClose}
        >
          ×
        </button>

        <div className="holiday-popup__content">
          <p className="holiday-popup__eyebrow">Ronnie&apos;s Q Holiday Notice</p>
          <h2 className="holiday-popup__title" id="holiday-popup-title">
            Please check our holiday hours
          </h2>
          <p className="holiday-popup__text" id="holiday-popup-description">
            Planning BBQ for the holidays? Please check our special hours and
            plan ahead for pickup so you don&apos;t miss out!
          </p>

          <div className="holiday-popup__hours" aria-label="Christmas week hours">
            <div className="holiday-popup__hours-row">
              <span>Tue, Dec 22 – Wed, Dec 23</span>
              <strong>10:30 AM – 7:00 PM</strong>
            </div>
            <div className="holiday-popup__hours-row">
              <span>Thu, Dec 24</span>
              <strong>10:30 AM – 2:00 PM</strong>
            </div>
            <div className="holiday-popup__hours-row">
              <span>Fri, Dec 25 – Mon, Dec 28</span>
              <strong>CLOSED</strong>
            </div>
          </div>

          <div className="holiday-popup__actions">
            <a
              href="/contact"
              className="holiday-popup__action holiday-popup__action--primary"
              onClick={handleClose}
            >
              View Holiday Hours <span aria-hidden="true">›</span>
            </a>
            <button
              type="button"
              className="holiday-popup__action holiday-popup__action--secondary"
              onClick={handleClose}
            >
              Got It
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
