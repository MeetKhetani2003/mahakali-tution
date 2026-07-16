import React from 'react';
import { Phone, Mail, MapPin } from 'lucide-react';
import Link from 'next/link';
import { FaInstagram as Instagram } from 'react-icons/fa';

export function TopHeader() {
  return (
    <div className="bg-sidebar text-sidebar-foreground py-2 text-xs md:text-sm font-medium z-50 relative">
      <div className="container mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-2">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <Phone className="w-3.5 h-3.5 text-secondary" />
            <a href="tel:8160536944" className="hover:text-secondary transition-colors">8160536944</a>
            <span>,</span>
            <a href="tel:6354831372" className="hover:text-secondary transition-colors">6354831372</a>
          </div>
          <div className="hidden md:flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-secondary" />
            <span>Deepamit Complex, Third Floor, Chandralok Road, Deesa</span>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <Link href="/login?role=student" className="hover:text-secondary transition-colors">Student Login</Link>
          <span className="text-sidebar-border">|</span>
          <Link href="/login?role=teacher" className="hover:text-secondary transition-colors">Franchise Login</Link>
          <span className="text-sidebar-border">|</span>
          <Link href="/login?role=admin" className="hover:text-secondary transition-colors">Admin Login</Link>
          <span className="text-sidebar-border">|</span>
          <a 
            href="https://www.instagram.com/Mahakalicomputerclasses" 
            target="_blank" 
            rel="noopener noreferrer"
            title="Follow us on Instagram @Mahakalicomputerclasses"
            className="flex items-center gap-1 hover:text-secondary transition-colors"
          >
            <Instagram className="w-3.5 h-3.5" style={{ color: '#E1306C' }} />
            <span className="hidden sm:inline">Instagram</span>
          </a>
        </div>
      </div>
    </div>
  );
}
