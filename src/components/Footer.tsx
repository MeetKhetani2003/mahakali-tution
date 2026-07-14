import Link from 'next/link';

export function Footer() {
  return (
    <footer style={{ background: 'var(--primary-dark)', color: 'white', padding: '5rem 0 2rem' }}>
      <div className="container grid grid-cols-4" style={{ gap: '4rem', paddingBottom: '3rem', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
        <div className="flex-col gap-2" style={{ gridColumn: 'span 1' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
            {/* Logo Placeholder */}
            <div style={{ width: '50px', height: '50px', borderRadius: '50%', background: 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 15px rgba(0,0,0,0.5)' }}>
              <span style={{ color: 'white', fontSize: '1rem', fontWeight: 'bold' }}>MCA</span>
            </div>
            <h3 style={{ margin: 0, color: 'white', fontSize: '1.25rem', lineHeight: 1.2 }}>Mahakali<br/><span className="text-accent">Computer Academy</span></h3>
          </div>
          <p style={{ fontSize: '0.95rem', color: '#94a3b8', lineHeight: 1.6 }}>A unit of Mahakali Education and Charitable Trust, empowering students with digital skills since 2025.</p>
        </div>
        
        <div>
          <h4 style={{ color: 'white', fontSize: '1.1rem', marginBottom: '1.5rem', letterSpacing: '0.05em' }}>Quick Links</h4>
          <div className="flex-col gap-2">
            <Link href="/" style={{ color: '#94a3b8', transition: 'color 0.2s', padding: '0.25rem 0', display: 'inline-block' }}>Home</Link>
            <Link href="/about" style={{ color: '#94a3b8', transition: 'color 0.2s', padding: '0.25rem 0', display: 'inline-block' }}>About Us</Link>
            <Link href="/placements" style={{ color: '#94a3b8', transition: 'color 0.2s', padding: '0.25rem 0', display: 'inline-block' }}>Placements</Link>
            <Link href="/verify-certificate" style={{ color: '#94a3b8', transition: 'color 0.2s', padding: '0.25rem 0', display: 'inline-block' }}>Verify Certificate</Link>
          </div>
        </div>

        <div>
          <h4 style={{ color: 'white', fontSize: '1.1rem', marginBottom: '1.5rem', letterSpacing: '0.05em' }}>Top Courses</h4>
          <div className="flex-col gap-2">
            <Link href="/courses" style={{ color: '#94a3b8', padding: '0.25rem 0', display: 'inline-block' }}>CCC</Link>
            <Link href="/courses" style={{ color: '#94a3b8', padding: '0.25rem 0', display: 'inline-block' }}>Tally Prime + GST</Link>
            <Link href="/courses" style={{ color: '#94a3b8', padding: '0.25rem 0', display: 'inline-block' }}>ADCA</Link>
            <Link href="/courses" style={{ color: '#94a3b8', padding: '0.25rem 0', display: 'inline-block' }}>Web Designing</Link>
          </div>
        </div>

        <div>
          <h4 style={{ color: 'white', fontSize: '1.1rem', marginBottom: '1.5rem', letterSpacing: '0.05em' }}>Contact Us</h4>
          <div className="flex-col gap-4" style={{ fontSize: '0.95rem', color: '#94a3b8' }}>
            <p style={{ margin: 0 }}>📍 Deepamit Complex, 3rd Floor, Chandralok Road, Deesa, Gujarat</p>
            <p style={{ margin: 0 }}>📞 8160536944 / 6354831372</p>
            <p style={{ margin: 0, fontSize: '0.8rem', color: '#64748b', marginTop: '1rem' }}>Reg. No. F/7177/B.K., GUJ/7077/B.K.</p>
          </div>
        </div>
      </div>
      <div className="container flex justify-between items-center" style={{ paddingTop: '2rem', color: '#64748b', fontSize: '0.85rem' }}>
        <p style={{ margin: 0 }}>&copy; {new Date().getFullYear()} Mahakali Computer Academy. All rights reserved.</p>
        <p style={{ margin: 0 }}>Designed with ❤️</p>
      </div>
    </footer>
  );
}
