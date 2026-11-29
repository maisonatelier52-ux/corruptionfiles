"use client";

import { Mail } from "lucide-react";
import NewsletterForm from "./NewsletterForm";

export default function NewsletterSidebar() {
  return (
    <section
      aria-labelledby="sidebar-newsletter-heading"
      className="rounded-lg bg-[#111827] p-6 text-white lg:sticky lg:top-24"
    >
      <Mail size={22} strokeWidth={1.75} className="text-[#64b5f6]" aria-hidden="true" />
      <h2
        id="sidebar-newsletter-heading"
        className="mt-4 text-xl font-bold leading-tight"
      >
        Become a Trendsetter
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-gray-300">
        Get the best of corruptionfiles, tailored for you.
      </p>

      <NewsletterForm sidebar />
    </section>
  );
}
