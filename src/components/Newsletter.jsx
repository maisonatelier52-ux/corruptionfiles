"use client";

import React from 'react';
import NewsletterForm from './NewsletterForm';
import { Mail } from 'lucide-react';

const Newsletter = () => {
  return (
    // 1. SEMANTIC: Used <section> instead of <div>
    <section className="w-full bg-[#f4f4f4] pt-10 pb-10 px-4 mt-20 mb-8 relative overflow-visible" aria-label="Newsletter Subscription">
      
      {/* Floating Mail Icon Badge */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-[#222] text-white p-5 rounded-full shadow-lg z-10">
        <Mail size={32} strokeWidth={1.5} aria-hidden="true" />
      </div>

      <div className="max-w-4xl mx-auto flex flex-col items-center text-center">
        {/* Header Text */}
        <div className="space-y-4">
          <h3 className="text-[13px] font-bold uppercase tracking-[0.3em] text-[#222]">
            Newsletter
          </h3>
          <h2 className="text-4xl md:text-6xl font-bold text-black tracking-tight leading-tight">
            Become a Trendsetter
          </h2>
          <p className="text-[16px] md:text-[18px] font-serif italic text-gray-500 max-w-2xl mx-auto leading-relaxed">
            Sign up for corruptionfiles’s Daily Digest and get the best of corruptionfiles, tailored for you.
          </p>
        </div>

        {/* 2. FORM: Wrapped in <form> for functionality and SEO */}
        <NewsletterForm />
      </div>
    </section>
  );
};

export default Newsletter;