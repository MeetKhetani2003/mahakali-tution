import React from 'react';
import { TopHeader } from './TopHeader';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { AdmissionPopup } from '../AdmissionPopup';
import { FaInstagram as Instagram } from 'react-icons/fa';

export function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col font-sans selection:bg-secondary selection:text-secondary-foreground">
      <TopHeader />
      <Navbar />
      <main className="flex-1">
        {children}
      </main>
      <Footer />
      <AdmissionPopup />

      {/* Floating Instagram Button */}
      <a
        href="https://www.instagram.com/Mahakalicomputerclasses"
        target="_blank"
        rel="noopener noreferrer"
        title="Follow us on Instagram @Mahakalicomputerclasses"
        className="fixed bottom-6 right-6 z-50 group flex flex-col items-center"
      >
        <div
          className="w-14 h-14 rounded-full flex items-center justify-center shadow-2xl transition-transform duration-300 group-hover:scale-110"
          style={{ background: 'linear-gradient(135deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)' }}
        >
          <Instagram className="w-7 h-7 text-white" />
        </div>
        <span
          className="mt-1 text-[10px] font-bold text-white bg-black/70 rounded-full px-2 py-0.5 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap"
        >
          @Mahakalicomputerclasses
        </span>
      </a>
    </div>
  );
}
