// Server component (no "use client"): the footer has no state or event handlers, so it
// doesn't need to ship to the browser. This also keeps homepage.json out of the client JS.
import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Instagram } from 'lucide-react';
import { getArticleCards } from "@/lib/article-archive";
import homepageData from "@/data/homepage.json";
import authorsData from "@/data/authors.json";

// Footer Shared Icon Helper
const FooterSocialIcon = ({ platform }) => {
  const iconProps = { size: 16, strokeWidth: 2 };
  const p = platform.toLowerCase();
  const imgClass = "w-[16px] h-[16px] object-contain opacity-70 grayscale group-hover:opacity-100 group-hover:grayscale-0 transition-all duration-200";

  switch (p) {
    case "instagram": return <Instagram {...iconProps} />;
    case "x": return (
      <svg viewBox="0 0 24 24" width={16} height={16} stroke="currentColor" fill="none" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" />
      </svg>
    );
    case "substack": return <Image src="/substack.webp" alt="Substack" width={16} height={16} className={imgClass} />;
    case "medium": return <Image src="/medium.webp" alt="Medium" width={16} height={16} className={imgClass} />;
    default: return null;
  }
};

// ─── COMPUTED ONCE AT MODULE LEVEL ───────────────────────────────────────────

function getLatestArticle() {
  return getArticleCards()[0] || null;
}

const LATEST_ARTICLE = getLatestArticle();

// ─── FOOTER ──────────────────────────────────────────────────────────────────

const Footer = () => {
  return (
    <footer className="w-full bg-[#f8f9fb] font-sans text-[#222] pt-16 pb-8 border-t border-gray-100">
      <div className="max-w-7xl mx-auto px-4">

        {/* MAIN FOOTER CONTENT (4 Columns) */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 md:gap-12 mb-5">

          {/* COLUMN 1: Categories */}
          <nav aria-labelledby="footer-news-heading">
            <h3 id="footer-news-heading" className="font-bold uppercase text-[14px] tracking-wider mb-6 border-b border-gray-200 pb-2">
              Categories
            </h3>
            <ul className="flex flex-col gap-3 text-[13px] font-medium text-gray-600">
              {(homepageData.categories || []).map((cat) => (
                <li key={cat.category}>
                  <Link href={`/${cat.category}`} className="hover:text-blue-500 transition-colors">{cat.label}</Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* COLUMN 2: Useful Links (UPDATED with all new pages) */}
          <nav aria-labelledby="footer-links-heading">
            <h3 id="footer-links-heading" className="font-bold uppercase text-[14px] tracking-wider mb-6 border-b border-gray-200 pb-2">
              Links
            </h3>
            <ul className="flex flex-col gap-3 text-[13px] font-medium text-gray-600">
              <li><Link href="/about" className="hover:text-blue-500 transition-colors">About Us</Link></li>
              <li><Link href="/our-team" className="hover:text-blue-500 transition-colors">Our Team</Link></li>
              <li><Link href="/contact" className="hover:text-blue-500 transition-colors">Contact Us</Link></li>
              <li><Link href="/editorial-policy" className="hover:text-blue-500 transition-colors">Editorial Policy</Link></li>
              <li><Link href="/corrections-policy" className="hover:text-blue-500 transition-colors">Corrections Policy</Link></li>
              <li><Link href="/source-methodology" className="hover:text-blue-500 transition-colors">Source Methodology</Link></li>
              <li><Link href="/ownership-and-funding" className="hover:text-blue-500 transition-colors">Ownership & Funding</Link></li>
              <li><Link href="/advertising-and-sponsored-content-policy" className="hover:text-blue-500 transition-colors">Advertising Policy</Link></li>
              <li><Link href="/right-of-reply-policy" className="hover:text-blue-500 transition-colors">Right of Reply</Link></li>
              <li><Link href="/legal" className="hover:text-blue-500 transition-colors">Legal</Link></li>
              <li><Link href="/terms-and-conditions" className="hover:text-blue-500 transition-colors">Terms and Conditions</Link></li>
              <li><Link href="/privacy-policy" className="hover:text-blue-500 transition-colors">Privacy Policy</Link></li>
            </ul>
          </nav>

          {/* COLUMN 3: Authors (unchanged) */}
          <nav aria-labelledby="footer-authors-heading">
            <h3 id="footer-authors-heading" className="font-bold uppercase text-[14px] tracking-wider mb-6 border-b border-gray-200 pb-2">
              Authors
            </h3>
            <ul className="flex flex-col gap-3 text-[13px] font-medium text-gray-600">
              {(authorsData.corruptionfiles || []).map((author) => (
                <li key={author.slug}>
                  <Link href={`/authors/${author.slug}`} className="hover:text-blue-500 transition-colors">{author.name}</Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* COLUMN 4: Latest (unchanged) */}
          <div>
            <h3 className="font-bold uppercase text-[14px] tracking-wider mb-6 border-b border-gray-200 pb-2">
              Latest
            </h3>

            {LATEST_ARTICLE ? (
              <article className="group">
                <div className="relative w-full mb-4 overflow-hidden bg-gray-100 h-40">
                  <Link href={`/${LATEST_ARTICLE.category}/${LATEST_ARTICLE.slug}`}>
                    <Image
                      src={LATEST_ARTICLE.image}
                      alt={LATEST_ARTICLE.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 300px"
                      className="object-cover object-top transition-transform duration-500 group-hover:scale-105"
                    />
                  </Link>
                </div>
                <span className="text-[11px] text-gray-500 block mb-2">
                  <time dateTime={new Date(LATEST_ARTICLE.date).toISOString().split('T')[0]}>
                    📅 {LATEST_ARTICLE.date}
                  </time>
                </span>
                <h4 className="font-bold text-[15px] leading-snug mb-2">
                  <Link
                    href={`/${LATEST_ARTICLE.category}/${LATEST_ARTICLE.slug}`}
                    className="hover:text-blue-500 transition-colors"
                  >
                    {LATEST_ARTICLE.title}
                  </Link>
                </h4>
                <span className="text-[11px] text-gray-500">
                  By{" "}
                  <Link
                    href={`/authors/${LATEST_ARTICLE.author.toLowerCase().replace(/\s+/g, "-")}`}
                    className="font-semibold text-gray-600 hover:text-blue-500 transition-colors"
                  >
                    {LATEST_ARTICLE.author}
                  </Link>
                </span>
              </article>
            ) : null}
          </div>

        </div>

        {/* BOTTOM BAR */}
        <div className="border-t border-gray-200 pt-8 flex flex-col md:flex-row justify-between items-center gap-8">
          
          <div className="text-[13px] text-gray-500 flex items-center">
            ©2026 - All rights reserved.
            <Link href="/" className="text-2xl ml-2 text-black hover:opacity-80 transition-opacity" style={{ fontFamily: 'var(--font-corruptionfiles)' }}>
              Corruption Files
            </Link>
          </div>

          <nav aria-label="Social Media Links" className="flex gap-5">
            {[
              { id: 'x', href: '#', hover: 'hover:text-black', label: 'Follow us on X (Twitter)' },
              { id: 'instagram', href: 'https://www.instagram.com/_corruptionfiles/', hover: 'hover:text-pink-600', label: 'Follow us on Instagram' },
              { id: 'substack', href: '#', hover: '', label: 'Corruption Files on Substack' },
              { id: 'medium', href: '#', hover: '', label: 'Corruption Files on Medium' }
            ].filter(({ href }) => /^https?:\/\//i.test(href)).map((site) => (
              <a 
                key={site.id} 
                href={site.href} 
                target="_blank" 
                rel="noopener noreferrer" 
                aria-label={site.label}
                className={`group text-gray-700 transition-colors duration-200 ${site.hover}`}
              >
                <FooterSocialIcon platform={site.id} />
              </a>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
};

export default Footer;