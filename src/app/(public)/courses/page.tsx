"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Search, Clock, Award, Loader2, ArrowRight } from 'lucide-react';
import { Input } from '@/components/ui/input';

export default function Courses() {
  const [searchTerm, setSearchTerm] = useState('');
  const [category, setCategory] = useState<string>('All');
  
  const [courseList, setCourseList] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch('/api/courses')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setCourseList(data);
        setIsLoading(false);
      })
      .catch(() => setIsLoading(false));
  }, []);
  
  // Extract unique categories
  const categories: string[] = ['All', ...Array.from(new Set<string>(courseList.map((c: any) => c.category || 'General')))];

  const filteredCourses = courseList.filter(course => {
    const matchesSearch = course.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          (course.code && course.code.toLowerCase().includes(searchTerm.toLowerCase()));
    const courseCategory = course.category || 'General';
    const matchesCategory = category === 'All' || courseCategory === category;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="pb-24 min-h-screen bg-gray-50">
      {/* Page Header */}
      <div className="bg-sidebar py-20 text-center relative overflow-hidden">
        <div className="absolute inset-0 bg-primary/10 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-primary/20 via-sidebar to-sidebar opacity-50" />
        <div className="container mx-auto px-4 relative z-10">
          <h1 className="text-4xl md:text-5xl font-heading font-extrabold text-white mb-6">Explore Our Programs</h1>
          <p className="text-sidebar-foreground/80 max-w-2xl mx-auto text-lg leading-relaxed">
            Discover industry-relevant courses designed to accelerate your career. Master the skills of tomorrow, today.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 -mt-8 relative z-20">
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6 flex flex-col md:flex-row gap-4 mb-12 max-w-4xl mx-auto">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
            <Input 
              placeholder="Search by course name or code..." 
              className="pl-12 h-14 bg-gray-50 border-transparent focus-visible:ring-primary text-base rounded-xl"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0 hide-scrollbar items-center">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`px-5 py-2.5 rounded-xl whitespace-nowrap text-sm font-bold transition-all ${
                  category === cat 
                  ? 'bg-primary text-white shadow-md shadow-primary/20 scale-105' 
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div className="flex justify-center p-20">
            <Loader2 className="w-12 h-12 animate-spin text-primary" />
          </div>
        ) : (
          <div>
            {filteredCourses.length === 0 ? (
              <div className="bg-white rounded-2xl border border-gray-100 p-16 text-center max-w-2xl mx-auto shadow-sm">
                <Search className="w-16 h-16 text-gray-300 mx-auto mb-6" />
                <h2 className="text-2xl font-bold mb-3 text-gray-800">No courses found</h2>
                <p className="text-gray-500 text-lg">We couldn't find any courses matching your search criteria. Try adjusting your filters.</p>
                <button 
                  onClick={() => { setSearchTerm(''); setCategory('All'); }}
                  className="mt-8 text-primary font-bold hover:underline"
                >
                  Clear all filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredCourses.map(course => (
                  <div key={course.id} className="bg-white rounded-[1.5rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.1)] transition-all duration-300 border border-gray-100 overflow-hidden flex flex-col group">
                    {/* Image Header */}
                    <div className="h-56 relative overflow-hidden bg-gray-100">
                      {course.bannerImage ? (
                        <img 
                          src={course.bannerImage} 
                          alt={course.name} 
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" 
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/10 to-primary/5 text-primary/40 font-bold text-lg">
                          {course.shortName}
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                      
                      <div className="absolute top-4 right-4 bg-white/95 backdrop-blur text-primary text-xs font-bold px-3 py-1.5 rounded-full shadow-sm">
                        {course.category || 'General'}
                      </div>
                    </div>

                    {/* Card Body */}
                    <div className="p-8 flex-1 flex flex-col relative bg-white">
                      <h3 className="text-xl font-heading font-extrabold mb-3 group-hover:text-primary transition-colors leading-snug text-gray-900">
                        {course.name}
                      </h3>
                      
                      <p className="text-gray-500 text-sm line-clamp-2 mb-6 leading-relaxed">
                        {course.description || "Comprehensive course covering fundamental to advanced concepts."}
                      </p>
                      
                      <div className="space-y-3 mt-auto">
                        <div className="flex items-center gap-3 text-sm font-semibold text-gray-600 bg-gray-50 p-3 rounded-xl border border-gray-100">
                          <Clock className="w-4 h-4 text-secondary" />
                          <span>{course.duration} {course.durationUnit}</span>
                        </div>
                        {course.eligibility && (
                          <div className="flex items-center gap-3 text-sm font-semibold text-gray-600 bg-gray-50 p-3 rounded-xl border border-gray-100">
                            <Award className="w-4 h-4 text-secondary" />
                            <span>{course.eligibility}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Footer */}
                    <div className="px-8 py-5 border-t border-gray-50 bg-gray-50/50 flex items-center justify-between">
                      <div className="font-extrabold text-primary text-lg">
                        {course.fees ? `₹${course.fees.toLocaleString()}` : 'Contact Us'}
                      </div>
                      <Link 
                        href={`/courses/${course.id}`}
                        className="w-12 h-12 rounded-full bg-white shadow-sm border border-gray-200 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white group-hover:shadow-md group-hover:border-primary transition-all duration-300"
                      >
                        <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
