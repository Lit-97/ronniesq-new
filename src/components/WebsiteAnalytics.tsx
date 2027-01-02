
"use client";

import { Analytics } from "@vercel/analytics/next";

export default function WebsiteAnalytics() {
  return (
    <Analytics
      beforeSend={(event) => {
        const pathname = new URL(event.url).pathname;

        // Don't count admin dashboard activity as customer traffic.
        if (pathname === "/admin" || pathname.startsWith("/admin/")) {
          return null;
        }

        return event;
      }}
    />
  );
}
