"use client";

import React, { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
;
import { CheckCircle2 } from 'lucide-react';

export function AdmissionPopup() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    // Check if we've shown it this session
    const hasShown = sessionStorage.getItem('admissionPopupShown');
    
    // Only show on home page on first load
    if (!hasShown && pathname === '/') {
      const timer = setTimeout(() => {
        setOpen(true);
        sessionStorage.setItem('admissionPopupShown', 'true');
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [pathname]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-[425px] p-0 overflow-hidden border-0">
        <DialogTitle className="sr-only">Admission Open 2025</DialogTitle>
        <div className="bg-primary p-6 text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-secondary/20 rounded-full blur-2xl -mr-10 -mt-10" />
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-secondary/20 rounded-full blur-xl -ml-10 -mb-10" />
          
          <h2 className="text-3xl font-heading font-bold text-white mb-2 relative z-10">
            Admission Open <span className="text-secondary">2025</span>
          </h2>
          <p className="text-primary-foreground/80 text-sm relative z-10">
            Secure your future with Deesa's top computer institute.
          </p>
        </div>
        
        <div className="p-6 bg-white">
          <ul className="space-y-3 mb-6">
            {[
              '100% Practical Training',
              'Government Recognized Certificates',
              'Job Placement Assistance',
              'Experienced Faculty'
            ].map((highlight, idx) => (
              <li key={idx} className="flex items-center gap-3 text-sm text-foreground/80 font-medium">
                <CheckCircle2 className="w-5 h-5 text-secondary shrink-0" />
                {highlight}
              </li>
            ))}
          </ul>
          
          <div className="flex flex-col gap-3">
            <Link 
              href="/admission" 
              onClick={() => setOpen(false)}
              className="w-full bg-secondary text-secondary-foreground hover:bg-secondary/90 py-3 rounded-lg font-bold text-center transition-transform hover:-translate-y-0.5"
            >
              Enroll Now
            </Link>
            <button 
              onClick={() => setOpen(false)}
              className="w-full py-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              Maybe Later
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
