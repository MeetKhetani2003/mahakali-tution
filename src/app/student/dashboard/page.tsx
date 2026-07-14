"use client";

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { BookOpen, Award, FileText, CalendarCheck, Loader2 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function StudentDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch('/api/student/stats')
      .then(res => res.json())
      .then(data => {
        if (!data.error) setStats(data);
        setIsLoading(false);
      })
      .catch(() => setIsLoading(false));
  }, []);

  const progressData = [
    { name: 'Jan', progress: 65 },
    { name: 'Feb', progress: 75 },
    { name: 'Mar', progress: 85 },
    { name: 'Apr', progress: 90 },
  ];

  if (isLoading) {
    return <div className="flex justify-center p-20"><Loader2 className="w-12 h-12 animate-spin text-primary" /></div>;
  }

  return (
    <div className="space-y-6">
      <div className="bg-primary text-primary-foreground rounded-2xl p-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-20 -mt-20" />
        <div className="relative z-10">
          <h1 className="text-3xl font-heading font-bold mb-2">Welcome back, {user?.name || 'Student'}!</h1>
          <p className="text-primary-foreground/80 text-lg">Ready to continue your learning journey?</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        <StatCard title="Enrolled Courses" value={stats?.enrolledCourses || 0} icon={BookOpen} color="text-blue-600" bg="bg-blue-100" />
        <StatCard title="Attendance" value={`${stats?.attendancePercentage || 0}%`} icon={CalendarCheck} color="text-green-600" bg="bg-green-100" />
        <StatCard title="Completed Exams" value={stats?.completedExams || 0} icon={Award} color="text-purple-600" bg="bg-purple-100" />
        <StatCard title="Pending Assignments" value={stats?.pendingAssignments || 0} icon={FileText} color="text-orange-600" bg="bg-orange-100" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-border p-6">
          <h2 className="text-xl font-bold mb-6">Learning Progress</h2>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={progressData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip cursor={{fill: 'transparent'}} />
                <Bar dataKey="progress" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-border p-6">
          <h2 className="text-xl font-bold mb-6">Upcoming Deadlines</h2>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-start gap-4 p-4 rounded-lg bg-muted/50 border border-transparent hover:border-border transition-colors">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0 font-bold">
                  {i * 2}d
                </div>
                <div>
                  <h3 className="font-bold text-foreground">Project Submission</h3>
                  <p className="text-sm text-muted-foreground mt-1">Advanced Web Development</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon: Icon, color, bg }: { title: string, value: string | number, icon: any, color: string, bg: string }) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-border p-6 flex items-center gap-4">
      <div className={`w-14 h-14 rounded-full ${bg} ${color} flex items-center justify-center shrink-0`}>
        <Icon className="w-6 h-6" />
      </div>
      <div>
        <p className="text-muted-foreground text-sm font-medium mb-1">{title}</p>
        <h3 className="text-2xl font-bold font-heading text-foreground">{value}</h3>
      </div>
    </div>
  );
}
