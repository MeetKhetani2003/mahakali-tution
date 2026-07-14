"use client";

import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useGetAdminStats, useGetCoursePopularity, useGetMonthlyAdmissions } from '@/lib/api-mock';
import { Users, BookOpen, GraduationCap, Briefcase, FileText, IndianRupee, Loader2 } from 'lucide-react';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function AdminDashboard() {
  const { user } = useAuth();
  const { data: stats, isLoading: statsLoading } = useGetAdminStats();
  const { data: popularityData } = useGetCoursePopularity();
  const { data: admissionsData } = useGetMonthlyAdmissions();

  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const formattedAdmissions = (admissionsData as any[])?.map((d) => ({
    name: monthNames[d.month - 1] || 'Unknown',
    count: d.count
  })) || [];

  if (statsLoading) return <div className="flex justify-center p-20"><Loader2 className="w-10 h-10 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-heading font-bold text-foreground">Admin Overview</h1>
          <p className="text-muted-foreground mt-1">Welcome, {user?.name}. Here's what's happening today.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Students" value={stats?.totalStudents || 0} icon={GraduationCap} color="text-blue-600" bg="bg-blue-100" />
        <StatCard title="Total Courses" value={stats?.totalCourses || 0} icon={BookOpen} color="text-indigo-600" bg="bg-indigo-100" />
        <StatCard title="Total Teachers" value={stats?.totalTeachers || 0} icon={Users} color="text-green-600" bg="bg-green-100" />
        <StatCard title="Pending Admissions" value={stats?.pendingAdmissions || 0} icon={FileText} color="text-orange-600" bg="bg-orange-100" />
        <StatCard title="Total Placements" value={stats?.totalPlacements || 0} icon={Briefcase} color="text-teal-600" bg="bg-teal-100" />
        <StatCard title="Revenue (Estimated)" value={`₹${stats?.totalRevenue?.toLocaleString() || 0}`} icon={IndianRupee} color="text-emerald-600" bg="bg-emerald-100" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-border p-6">
          <h2 className="text-xl font-bold mb-6">Monthly Admissions</h2>
          <div className="h-[300px]">
            {formattedAdmissions.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={formattedAdmissions}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} />
                  <YAxis axisLine={false} tickLine={false} />
                  <Tooltip cursor={{fill: 'transparent'}} />
                  <Line type="monotone" dataKey="count" stroke="hsl(var(--primary))" strokeWidth={3} dot={{r: 4, fill: "hsl(var(--primary))"}} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-muted-foreground">No admission data</div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-border p-6">
          <h2 className="text-xl font-bold mb-6">Course Popularity</h2>
          <div className="h-[300px]">
            {popularityData && popularityData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={popularityData} layout="vertical" margin={{ left: 50 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                  <XAxis type="number" axisLine={false} tickLine={false} />
                  <YAxis dataKey="courseName" type="category" axisLine={false} tickLine={false} />
                  <Tooltip cursor={{fill: 'transparent'}} />
                  <Bar dataKey="enrollmentCount" fill="hsl(var(--secondary))" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-muted-foreground">No enrollment data</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon: Icon, color, bg }: any) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-border p-6 flex items-center gap-4">
      <div className={`w-14 h-14 rounded-full ${bg} flex items-center justify-center shrink-0`}>
        <Icon className={`w-7 h-7 ${color}`} />
      </div>
      <div>
        <p className="text-sm font-semibold text-muted-foreground">{title}</p>
        <h3 className="text-2xl font-bold text-foreground mt-1">{value}</h3>
      </div>
    </div>
  );
}
