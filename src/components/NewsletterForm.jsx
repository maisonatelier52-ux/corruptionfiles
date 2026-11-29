"use client";

import { useState } from "react";

/** Uses a real, server-side provider integration; reports failure honestly. */
export default function NewsletterForm({ sidebar = false }) {
  const [state, setState] = useState("idle");
  const [message, setMessage] = useState("");
  async function handleSubmit(event) {
    event.preventDefault();
    if (state === "loading") return;
    const form = event.currentTarget;
    const email = form.elements.namedItem("email")?.value || "";
    const website = form.elements.namedItem("website")?.value || "";
    setState("loading");
    setMessage("");
    try {
      const response = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, website }),
      });
      const body = await response.json();
      if (!response.ok || !body.ok) throw new Error(body.error || "Subscription failed.");
      form.reset();
      setState("success");
      setMessage("Subscription request received.");
    } catch (error) {
      setState("error");
      setMessage(error.message || "Subscription could not be completed.");
    }
  }
  return (
    <div className={sidebar ? "mt-5" : "mt-10 w-full max-w-xl"}>
      <form
        onSubmit={handleSubmit}
        className={sidebar
          ? "flex flex-col gap-2.5"
          : "flex flex-col sm:flex-row w-full bg-white shadow-sm border border-gray-100 overflow-hidden focus-within:ring-2 focus-within:ring-[#1565c0]"}
      >
        <label htmlFor={sidebar ? "sidebar-newsletter-email" : "newsletter-email"} className="sr-only">Email address</label>
        <input
          id={sidebar ? "sidebar-newsletter-email" : "newsletter-email"}
          name="email"
          type="email"
          placeholder={sidebar ? "Your e-mail address" : "Please enter your e-mail"}
          required
          maxLength={254}
          autoComplete="email"
          className={sidebar
            ? "w-full rounded-md border border-gray-600 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-gray-400 focus:border-[#2196f3] focus:outline-none focus:ring-2 focus:ring-[#2196f3]/40"
            : "flex-1 px-6 py-4 text-[14px] text-gray-700 bg-white focus:outline-none placeholder:text-gray-500 placeholder:italic min-w-0"}
        />
        <div className="hidden" aria-hidden="true"><label>Website <input name="website" type="text" tabIndex={-1} autoComplete="off" /></label></div>
        <button
          type="submit"
          disabled={state === "loading"}
          className={sidebar
            ? "w-full rounded-md bg-[#2196f3] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1e88e5] disabled:opacity-60"
            : "bg-[#2196f3] text-white px-10 py-4 text-[13px] font-bold uppercase tracking-wider hover:bg-blue-600 transition-colors whitespace-nowrap disabled:opacity-60"}
        >
          {state === "loading" ? "Subscribing…" : "Subscribe"}
        </button>
      </form>
      {message && (
        <p role="status" aria-live="polite" className={`mt-2 text-sm ${state === "error" ? (sidebar ? "text-red-200" : "text-red-700") : (sidebar ? "text-green-200" : "text-green-800")}`}>
          {message}
        </p>
      )}
    </div>
  );
}
