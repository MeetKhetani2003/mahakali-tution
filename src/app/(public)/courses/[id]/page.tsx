"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { Loader2, Clock, BookOpen, Target, CheckCircle2, ChevronRight, Award, GraduationCap, Users, CalendarDays, Zap } from 'lucide-react';

export default function CourseDetails() {
  const { id } = useParams();
  const router = useRouter();
  
  const [course, setCourse] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    fetch(`/api/courses/${id}`)
      .then(res => res.json())
      .then(data => {
        if (!data.error) {
          setCourse(data);
        }
        setIsLoading(false);
      })
      .catch(() => setIsLoading(false));
  }, [id]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex justify-center items-center bg-gray-50">
        <Loader2 className="w-16 h-16 text-primary animate-spin" />
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen flex flex-col justify-center items-center text-center px-4 bg-gray-50">
        <div className="bg-white p-12 rounded-3xl shadow-sm border border-gray-100 max-w-lg w-full">
          <BookOpen className="w-20 h-20 text-gray-200 mx-auto mb-6" />
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Course not found</h2>
          <p className="text-gray-500 mb-8 leading-relaxed">The program you are looking for might have been moved or removed from our curriculum.</p>
          <Link href="/courses" className="bg-primary text-white px-8 py-3 rounded-xl font-bold hover:bg-primary/90 transition-all shadow-md">
            Browse All Programs
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="pb-24 bg-gray-50 min-h-screen">
      {/* Dynamic Hero Section */}
      <div className="relative pt-12 pb-32 text-white overflow-hidden bg-gray-900">
        {/* Banner Image Background */}
        {course.bannerImage ? (
          <>
            <div className="absolute inset-0 bg-black/60 z-10" />
            <img src={course.bannerImage} alt={course.name} className="absolute inset-0 w-full h-full object-cover blur-sm scale-105 opacity-60" />
          </>
        ) : (
          <div className="absolute inset-0 bg-primary/20 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-primary/30 via-gray-900 to-gray-900 opacity-90 z-0" />
        )}
        
        <div className="container mx-auto px-4 relative z-20">
          <div className="flex items-center gap-2 text-sm text-gray-300 mb-8 font-medium">
            <Link href="/" className="hover:text-white transition-colors">Home</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link href="/courses" className="hover:text-white transition-colors">Programs</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-white/80 font-bold">{course.category || 'General'}</span>
          </div>

          <div className="max-w-4xl">
            <div className="flex flex-wrap items-center gap-4 mb-6">
              <span className="bg-primary text-white text-sm font-extrabold px-4 py-1.5 rounded-full uppercase tracking-wider shadow-md border border-primary-foreground/20">
                {course.code || course.shortName}
              </span>
              {course.eligibility && (
                <span className="bg-white/10 backdrop-blur-md text-white text-sm font-bold px-4 py-1.5 rounded-full flex items-center gap-2 border border-white/20">
                  <GraduationCap className="w-4 h-4" /> Eligibility: {course.eligibility}
                </span>
              )}
            </div>
            
            <h1 className="text-4xl md:text-6xl font-heading font-extrabold mb-8 leading-[1.1] tracking-tight">
              {course.name}
            </h1>
            
            <div className="flex flex-wrap items-center gap-8 text-white/90 font-semibold text-lg">
              <div className="flex items-center gap-3 bg-black/20 backdrop-blur px-5 py-2.5 rounded-2xl border border-white/10">
                <Clock className="w-6 h-6 text-primary-foreground" />
                <span>{course.duration} {course.durationUnit}</span>
              </div>
              {course.enrollmentCount !== undefined && (
                <div className="flex items-center gap-3 bg-black/20 backdrop-blur px-5 py-2.5 rounded-2xl border border-white/10">
                  <Users className="w-6 h-6 text-primary-foreground" />
                  <span>{course.enrollmentCount} Active Learners</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 -mt-20 relative z-30">
        <div className="flex flex-col lg:flex-row gap-8">
          
          {/* Main Content Area */}
          <div className="flex-1 space-y-8">
            {/* Banner Preview if exists */}
            {course.bannerImage && (
              <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100 p-2">
                <img src={course.bannerImage} alt={course.name} className="w-full h-[400px] object-cover rounded-2xl" />
              </div>
            )}

            <div className="bg-white rounded-3xl shadow-lg border border-gray-100 overflow-hidden">
              {/* Tab Navigation */}
              <div className="flex border-b border-gray-100 overflow-x-auto custom-scrollbar bg-gray-50/50">
                {[
                  { id: 'overview', label: 'Program Overview', icon: BookOpen },
                  { id: 'curriculum', label: 'Curriculum', icon: Target },
                  { id: 'career', label: 'Career Impact', icon: Award },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-3 px-8 py-5 font-bold text-sm whitespace-nowrap transition-all ${
                      activeTab === tab.id 
                      ? 'border-b-2 border-primary text-primary bg-white shadow-[0_4px_20px_-10px_rgba(0,0,0,0.1)]' 
                      : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100/50'
                    }`}
                  >
                    <tab.icon className={`w-5 h-5 ${activeTab === tab.id ? 'text-primary' : 'text-gray-400'}`} />
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Tab Content */}
              <div className="p-8 md:p-12">
                                {activeTab === 'overview' && (
                  <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <h3 className="text-2xl font-bold mb-6 text-gray-900">About This Program</h3>
                    <div className="prose prose-lg max-w-none text-gray-600 leading-relaxed whitespace-pre-line">
                      {course.overview || course.description || 'This comprehensive program is designed to take you from foundational concepts to advanced practical applications.'}
                    </div>
                  </div>
                )}

                {activeTab === 'curriculum' && (
                  <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <h3 className="text-2xl font-bold mb-8 text-gray-900">What You Will Learn</h3>
                    <div className="prose prose-lg max-w-none text-gray-600 leading-relaxed whitespace-pre-line">
                      {course.curriculum || 'Curriculum details will be provided soon.'}
                    </div>
                  </div>
                )}

                {activeTab === 'career' && (
                  <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <h3 className="text-2xl font-bold mb-6 text-gray-900">Career Outcomes</h3>
                    <div className="prose prose-lg max-w-none text-gray-600 leading-relaxed whitespace-pre-line">
                      {course.careerImpact || 'Career outcome details will be provided soon.'}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Sticky Sidebar */}
          <div className="lg:w-96 shrink-0">
            <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-8 sticky top-24">
              <div className="mb-8 pb-8 border-b border-gray-100 text-center">
                <div className="text-gray-500 font-semibold mb-2 uppercase tracking-wider text-sm">Investment</div>
                <div className="text-4xl font-extrabold text-primary">
                  {course.fees ? `₹${course.fees.toLocaleString()}` : 'Contact Us'}
                </div>
              </div>

              <div className="space-y-6 mb-8">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 text-gray-600 font-medium">
                    <Clock className="w-5 h-5 text-gray-400" /> Duration
                  </div>
                  <span className="font-bold text-gray-900">{course.duration} {course.durationUnit}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 text-gray-600 font-medium">
                    <BookOpen className="w-5 h-5 text-gray-400" /> Curriculum
                  </div>
                  <span className="font-bold text-gray-900">Updated 2026</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 text-gray-600 font-medium">
                    <Award className="w-5 h-5 text-gray-400" /> Certificate
                  </div>
                  <span className="font-bold text-gray-900">Included</span>
                </div>
              </div>

              <button 
                className="w-full bg-gray-900 text-white font-bold py-4 rounded-xl hover:bg-gray-800 transition-colors shadow-lg hover:shadow-xl active:scale-95 flex items-center justify-center gap-2 text-lg"
                onClick={() => router.push('/admission')}
              >
                Enroll Now <ChevronRight className="w-5 h-5" />
              </button>
              
              <p className="text-center text-xs text-gray-400 font-medium mt-4">Secure your spot. Limited seats available.</p>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
