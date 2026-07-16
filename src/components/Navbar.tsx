"use client";

import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { usePathname } from 'next/navigation';

export function Navbar() {
  const { data: session } = useSession();
  const pathname = usePathname();

  return (
    <nav className="glass" style={{ position: 'sticky', top: 0, zIndex: 50, padding: '1rem 0' }}>
      <div className="container flex justify-between items-center">
        <Link href="/" className="flex items-center gap-2">
          {/* Logo Placeholder */}
          <div style={{ width: '45px', height: '45px', borderRadius: '50%', background: 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: 'var(--shadow-md)' }}>
            <span style={{ color: 'white', fontSize: '0.9rem', fontWeight: 'bold' }}>MET</span>
          </div>
          <span style={{ fontSize: '1.25rem', fontWeight: 'bold', color: 'var(--primary-dark)', letterSpacing: '-0.02em' }}>
            Mahakali <span className="text-accent">Education and Charitable Trust</span>
          </span>
        </Link>
        
        <div className="flex items-center gap-8">
          <Link href="/courses" style={{ fontWeight: pathname === '/courses' ? '700' : '500', color: pathname === '/courses' ? 'var(--primary)' : 'var(--text-muted)' }}>Courses</Link>
          <Link href="/about" style={{ fontWeight: pathname === '/about' ? '700' : '500', color: pathname === '/about' ? 'var(--primary)' : 'var(--text-muted)' }}>About Us</Link>
          <Link href="/placements" style={{ fontWeight: pathname === '/placements' ? '700' : '500', color: pathname === '/placements' ? 'var(--primary)' : 'var(--text-muted)' }}>Placements</Link>
          <Link href="/verify-certificate" style={{ fontWeight: pathname === '/verify-certificate' ? '700' : '500', color: pathname === '/verify-certificate' ? 'var(--primary)' : 'var(--text-muted)' }}>Verify Certificate</Link>
          
          {session ? (
            <Link href={(session.user as any)?.role === 'admin' ? '/admin' : '/dashboard'} className="btn btn-primary" style={{ padding: '0.5rem 1.25rem', fontSize: '0.9rem' }}>
              Dashboard
            </Link>
          ) : (
            <Link href="/login" className="btn btn-outline" style={{ padding: '0.5rem 1.25rem', fontSize: '0.9rem' }}>
              Login
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
