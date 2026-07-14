"use client";

import React from 'react';
import { useListPlacements } from '@/lib/api-mock';
import { Briefcase, Building2, MapPin, Loader2 } from 'lucide-react';

export default function Placements() {
  const { data: placementsData, isLoading } = useListPlacements({ limit: 100 });
  const placements = placementsData?.placements || [];

  return (
    <div className="pb-20 bg-muted/20 min-h-screen">
      {/* Page Header */}
      <div className="bg-sidebar py-16 text-center border-b-[6px] border-secondary relative overflow-hidden">
        <div className="container mx-auto px-4 relative z-10">
          <h1 className="text-4xl md:text-5xl font-heading font-bold text-white mb-4">Student Placements</h1>
          <p className="text-sidebar-foreground/80 max-w-2xl mx-auto text-lg">
            Our alumni are working at top companies. Join us and be the next success story.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 mt-12">
        {/* Stats Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          <div className="bg-white rounded-xl p-6 border border-border shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
              <Briefcase className="w-6 h-6 text-primary" />
            </div>
            <div>
              <div className="text-2xl font-bold text-foreground">95%</div>
              <div className="text-sm text-muted-foreground font-medium uppercase">Placement Rate</div>
            </div>
          </div>
          <div className="bg-white rounded-xl p-6 border border-border shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-secondary/10 flex items-center justify-center shrink-0">
              <Building2 className="w-6 h-6 text-secondary" />
            </div>
            <div>
              <div className="text-2xl font-bold text-foreground">50+</div>
              <div className="text-sm text-muted-foreground font-medium uppercase">Hiring Partners</div>
            </div>
          </div>
          <div className="bg-white rounded-xl p-6 border border-border shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-chart-2/10 flex items-center justify-center shrink-0">
              <MapPin className="w-6 h-6 text-chart-2" />
            </div>
            <div>
              <div className="text-2xl font-bold text-foreground">Deesa & Beyond</div>
              <div className="text-sm text-muted-foreground font-medium uppercase">Job Locations</div>
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-10 h-10 text-primary animate-spin" />
          </div>
        ) : placements.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-xl border border-border">
            <Briefcase className="w-16 h-16 text-muted mx-auto mb-4" />
            <h3 className="text-xl font-bold text-foreground">No placement records found</h3>
            <p className="text-muted-foreground">Placement records are being updated.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {placements.map((placement) => (
              <div key={placement.id} className="bg-white rounded-xl overflow-hidden border border-border shadow-sm hover:shadow-md transition-shadow">
                <div className="p-6 text-center">
                  <div className="w-24 h-24 mx-auto bg-muted rounded-full mb-4 border-4 border-white shadow-sm overflow-hidden flex items-center justify-center text-3xl font-bold text-muted-foreground">
                    {placement.studentPhoto ? (
                      <img src={placement.studentPhoto} alt={placement.studentName} className="w-full h-full object-cover" />
                    ) : (
                      placement.studentName.charAt(0)
                    )}
                  </div>
                  <h3 className="font-bold text-lg text-foreground mb-1">{placement.studentName}</h3>
                  <p className="text-xs text-primary font-semibold bg-primary/5 inline-block px-2 py-1 rounded mb-4">
                    {placement.course || 'Alumni'}
                  </p>
                  
                  <div className="bg-muted rounded-lg p-3 text-left">
                    <div className="flex items-center gap-2 mb-2">
                      <Briefcase className="w-4 h-4 text-muted-foreground shrink-0" />
                      <span className="font-semibold text-sm text-foreground truncate">{placement.designation}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Building2 className="w-4 h-4 text-muted-foreground shrink-0" />
                      <span className="text-sm text-muted-foreground truncate">{placement.company}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
