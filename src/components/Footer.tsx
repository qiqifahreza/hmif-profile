import React from 'react';

const InstagramIcon: React.FC<{ size?: number; className?: string }> = ({ size = 18, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </svg>
);

export const Footer: React.FC = () => {
  return (
    <footer
      id="kontak"
      className="bg-slate-100 dark:bg-[#0c0c0f] border-t border-slate-300 dark:border-[#3c3c44] text-slate-600 dark:text-[#bebeca] py-6 sm:py-10 transition-colors duration-300"
    >
      <div className="w-full px-4 sm:px-6 md:px-10 lg:px-14 xl:px-20 flex flex-col sm:flex-row justify-between items-center gap-4 sm:gap-6 text-center sm:text-left">
        
        {/* Identitas Organisasi */}
        <div>
          <h4 className="text-slate-900 dark:text-white font-bold text-sm sm:text-base leading-snug">
            Himpunan Informatika UISI - Kabinet Samvaya
          </h4>
          <p className="text-[11px] sm:text-xs text-slate-500 dark:text-[#bebeca]/80 mt-1">
            Universitas Internasional Semen Indonesia • PT Semen Indonesia Gresik
          </p>
        </div>

        {/* Ikon Sosial Media */}
        <div className="flex items-center space-x-3 shrink-0">
          <a
            href="https://www.instagram.com/hmif.uisi/"
            target="_blank"
            rel="noreferrer"
            className="p-2 rounded-xl border border-slate-300 dark:border-[#3c3c44] hover:bg-slate-200 dark:hover:bg-[#232329] text-slate-700 dark:text-[#bebeca] hover:text-slate-950 dark:hover:text-white transition-all shadow-sm cursor-pointer"
            aria-label="Instagram"
          >
            <InstagramIcon size={16} />
          </a>
        </div>
      </div>

      {/* Copyright */}
      <div className="mt-5 pt-4 border-t border-slate-200 dark:border-white/5 text-center text-[10px] sm:text-xs text-slate-400 dark:text-[#bebeca]/50 font-mono">
        &copy; {new Date().getFullYear()} HMIF UISI. All rights reserved.
      </div>
    </footer>
  );
};