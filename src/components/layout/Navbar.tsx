"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
;
import { Menu, X } from 'lucide-react';
const logoPath = '/image_1784024029441.png';

const navItems = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about' },
  { label: 'Courses', href: '/courses' },
  { label: 'Placements', href: '/placements' },
  { label: 'Gallery', href: '/gallery' },
  { label: 'Blog', href: '/blog' },
  { label: 'Contact', href: '/contact' },
  { label: 'Verify', href: '/verify-certificate' },
];

export function Navbar() {
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header 
      className={`sticky top-0 z-40 w-full transition-all duration-300 ${
        isScrolled ? 'bg-white/95 backdrop-blur-md shadow-md py-3' : 'bg-white py-4'
      }`}
    >
      <div className="container mx-auto px-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3 group">
          <img 
            src={logoPath} 
            alt="Mahakali Education and Charitable Trust Logo" 
            className="h-12 w-auto object-contain transition-transform group-hover:scale-105"
          />
          <div className="flex flex-col">
            <span className="text-primary font-heading font-bold text-lg md:text-xl leading-tight">MAHAKALI</span>
            <span className="text-muted-foreground text-xs md:text-sm font-semibold tracking-wide uppercase">Education and Charitable Trust</span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-6">
          {navItems.map((item) => {
            const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
            return (
              <Link 
                key={item.href} 
                href={item.href}
                className={`relative font-medium text-sm transition-colors hover:text-primary ${
                  isActive ? 'text-primary' : 'text-foreground'
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute -bottom-1.5 left-0 w-full h-0.5 bg-secondary rounded-full transform origin-left animate-in fade-in slide-in-from-left-2 duration-300" />
                )}
              </Link>
            );
          })}
          <Link 
            href="/admission"
            className="bg-primary text-primary-foreground px-5 py-2 rounded-full font-medium text-sm hover:bg-primary/90 transition-all shadow-sm hover:shadow-md hover:-translate-y-0.5 active:translate-y-0"
          >
            Admission
          </Link>
        </nav>

        {/* Mobile Toggle */}
        <button 
          className="lg:hidden text-foreground p-2"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle Menu"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Nav */}
      {mobileMenuOpen && (
        <div className="lg:hidden absolute top-full left-0 w-full bg-white border-t border-border shadow-lg animate-in slide-in-from-top-2">
          <nav className="flex flex-col py-4 px-4 gap-2">
            {navItems.map((item) => (
              <Link 
                key={item.href} 
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`px-4 py-3 rounded-md text-sm font-medium ${
                  pathname === item.href ? 'bg-primary/5 text-primary' : 'text-foreground hover:bg-muted'
                }`}
              >
                {item.label}
              </Link>
            ))}
            <Link 
              href="/admission"
              onClick={() => setMobileMenuOpen(false)}
              className="mt-2 bg-primary text-primary-foreground px-4 py-3 rounded-md text-sm font-medium text-center"
            >
              Apply for Admission
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
