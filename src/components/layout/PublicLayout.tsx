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

    </div>
  );
}
