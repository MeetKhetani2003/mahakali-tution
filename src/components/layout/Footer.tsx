import React from 'react';
import Link from 'next/link';
;
import { MapPin, Phone, Mail, ArrowRight } from 'lucide-react'; import { FaFacebook as Facebook, FaTwitter as Twitter, FaInstagram as Instagram, FaLinkedin as Linkedin } from 'react-icons/fa';
const logoPath = '/image_1784024029441.png';

export function Footer() {
  return (
    <footer className="bg-sidebar text-sidebar-foreground pt-16 pb-8 border-t-[6px] border-secondary">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-3 bg-white/5 p-3 rounded-xl inline-block w-fit">
              <img src={logoPath} alt="Logo" className="w-12 h-12 object-contain bg-white rounded-lg p-1" />
              <div>
                <h3 className="font-heading font-bold text-lg leading-none">MAHAKALI</h3>
                <span className="text-xs text-secondary font-semibold uppercase tracking-wider">Education and Charitable Trust</span>
              </div>
            </div>
            <p className="text-sidebar-foreground/80 text-sm leading-relaxed mt-4">
              Empowering students in Deesa with practical, job-oriented computer education. Government recognized courses with a 95% placement rate.
            </p>
            <div className="flex gap-3 pt-2">
              <a href="#" target="_blank" rel="noopener noreferrer" className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center hover:bg-secondary hover:text-secondary-foreground transition-colors"><Facebook className="w-4 h-4" /></a>
              <a href="#" target="_blank" rel="noopener noreferrer" className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center hover:bg-secondary hover:text-secondary-foreground transition-colors"><Twitter className="w-4 h-4" /></a>
              <a 
                href="https://www.instagram.com/Mahakalicomputerclasses" 
                target="_blank" 
                rel="noopener noreferrer" 
                title="Follow us on Instagram"
                className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center transition-all hover:scale-110"
                style={{ background: 'linear-gradient(135deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)' }}
              >
                <Instagram className="w-4 h-4 text-white" />
              </a>
              <a href="#" target="_blank" rel="noopener noreferrer" className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center hover:bg-secondary hover:text-secondary-foreground transition-colors"><Linkedin className="w-4 h-4" /></a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-heading font-bold text-lg mb-5 flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-secondary block"></span> Quick Links
            </h4>
            <ul className="space-y-3">
              {[
                { label: 'About Us', href: '/about' },
                { label: 'All Courses', href: '/courses' },
                { label: 'Student Placements', href: '/placements' },
                { label: 'Photo Gallery', href: '/gallery' },
                { label: 'Contact Us', href: '/contact' }
              ].map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sidebar-foreground/80 hover:text-secondary transition-colors flex items-center gap-2 group text-sm">
                    <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-1" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Top Courses */}
          <div>
            <h4 className="font-heading font-bold text-lg mb-5 flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-secondary block"></span> Top Courses
            </h4>
            <ul className="space-y-3">
              <li className="text-sidebar-foreground/80 text-sm flex items-center gap-2"><ArrowRight className="w-3 h-3 text-secondary" /> Advanced Diploma (ADCA)</li>
              <li className="text-sidebar-foreground/80 text-sm flex items-center gap-2"><ArrowRight className="w-3 h-3 text-secondary" /> Tally Prime + GST</li>
              <li className="text-sidebar-foreground/80 text-sm flex items-center gap-2"><ArrowRight className="w-3 h-3 text-secondary" /> CCC Government Course</li>
              <li className="text-sidebar-foreground/80 text-sm flex items-center gap-2"><ArrowRight className="w-3 h-3 text-secondary" /> Web Designing</li>
              <li className="text-sidebar-foreground/80 text-sm flex items-center gap-2"><ArrowRight className="w-3 h-3 text-secondary" /> Python & AI Basics</li>
            </ul>
            <Link href="/courses" className="inline-block mt-4 text-sm text-secondary hover:underline font-medium">View All 23+ Courses →</Link>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="font-heading font-bold text-lg mb-5 flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-secondary block"></span> Contact Us
            </h4>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-secondary shrink-0 mt-0.5" />
                <span className="text-sm text-sidebar-foreground/80 leading-relaxed">
                  Deepamit Complex, Third Floor,<br />Chandralok Road,<br />Deesa, Gujarat 385535
                </span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-secondary shrink-0" />
                <div className="flex flex-col text-sm text-sidebar-foreground/80">
                  <a href="tel:8160536944" className="hover:text-white transition-colors">+91 81605 36944</a>
                  <a href="tel:6354831372" className="hover:text-white transition-colors">+91 63548 31372</a>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-secondary shrink-0" />
                <a href="mailto:info@mahakaliacademy.com" className="text-sm text-sidebar-foreground/80 hover:text-white transition-colors">
                  info@mahakaliacademy.com
                </a>
              </div>
            </div>
          </div>

        </div>

        <div className="border-t border-white/10 pt-6 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-sidebar-foreground/60">
          <p>© {new Date().getFullYear()} Mahakali Education and Charitable Trust. All Rights Reserved.</p>
          <div className="flex gap-4">
            <Link href="#" className="hover:text-white transition-colors">Privacy Policy</Link>
            <Link href="#" className="hover:text-white transition-colors">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
