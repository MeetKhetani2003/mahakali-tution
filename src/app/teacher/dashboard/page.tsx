"use client";

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Users, FileText, BookOpen, Award, Loader2 } from 'lucide-react';

export default function TeacherDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    studentsCount: 0,
    coursesCount: 0,
    ungradedCount: 0,
    examsCount: 0
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch('/api/teacher/stats')
      .then(res => res.json())
      .then(data => {
        if (!data.error) setStats(data);
        setIsLoading(false);
      })
      .catch(() => setIsLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div className="bg-blue-900 text-white rounded-2xl p-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-20 -mt-20" />
        <div className="relative z-10">
          <h1 className="text-3xl font-heading font-bold mb-2">Welcome back, {user?.name}!</h1>
          <p className="text-blue-100 text-lg">Manage your classes and students.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-border p-6 flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-blue-100 flex items-center justify-center shrink-0">
            <Users className="w-7 h-7 text-blue-600" />
          </div>
          <div>
            <p className="text-sm font-semibold text-muted-foreground">My Students</p>
            <h3 className="text-2xl font-bold text-foreground mt-1">
              {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : stats.studentsCount}
            </h3>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-border p-6 flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-green-100 flex items-center justify-center shrink-0">
            <BookOpen className="w-7 h-7 text-green-600" />
          </div>
          <div>
            <p className="text-sm font-semibold text-muted-foreground">My Courses</p>
            <h3 className="text-2xl font-bold text-foreground mt-1">
              {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : stats.coursesCount}
            </h3>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-border p-6 flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-orange-100 flex items-center justify-center shrink-0">
            <FileText className="w-7 h-7 text-orange-600" />
          </div>
          <div>
            <p className="text-sm font-semibold text-muted-foreground">To Grade</p>
            <h3 className="text-2xl font-bold text-foreground mt-1">
              {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : stats.ungradedCount}
            </h3>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-border p-6 flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-purple-100 flex items-center justify-center shrink-0">
            <Award className="w-7 h-7 text-purple-600" />
          </div>
          <div>
            <p className="text-sm font-semibold text-muted-foreground">Active Exams</p>
            <h3 className="text-2xl font-bold text-foreground mt-1">
              {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : stats.examsCount}
            </h3>
          </div>
        </div>
      </div>
      
      {/* Teacher dashboard specific widgets can go here */}
    </div>
  );
}
