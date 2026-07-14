"use client";

import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useListAttendance } from '@/lib/api-mock';
import { Calendar as CalendarIcon, Loader2, CheckCircle2, XCircle, AlertCircle } from 'lucide-react';
import { DayPicker } from 'react-day-picker';
import 'react-day-picker/dist/style.css';

export default function StudentAttendance() {
  const { user } = useAuth();
  const [date, setDate] = useState<Date>(new Date());
  
  const month = date.getMonth() + 1;
  const year = date.getFullYear();

  const { data: attendanceData, isLoading } = useListAttendance({ 
    studentId: user?.id,
    month,
    year
  });

  const records = attendanceData || [];

  // Prepare modifiers for the calendar
  const presentDates = records.filter(r => r.status === 'present').map(r => new Date(r.date));
  const absentDates = records.filter(r => r.status === 'absent').map(r => new Date(r.date));
  const lateDates = records.filter(r => r.status === 'late').map(r => new Date(r.date));

  const total = records.length;
  const present = presentDates.length;
  const absent = absentDates.length;
  const percentage = total > 0 ? Math.round((present / total) * 100) : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-heading font-bold text-foreground">Attendance Record</h1>
        <p className="text-muted-foreground mt-1">View your attendance history.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-border p-6 text-center">
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-2">Overall Attendance</h3>
            <div className={`text-5xl font-bold mb-4 ${percentage >= 75 ? 'text-green-600' : 'text-destructive'}`}>
              {percentage}%
            </div>
            {percentage < 75 && percentage > 0 && (
              <p className="text-sm text-destructive flex items-center justify-center gap-1">
                <AlertCircle className="w-4 h-4" /> Below required 75%
              </p>
            )}
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-border p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-green-500" />
                <span className="font-medium">Present</span>
              </div>
              <span className="font-bold text-lg">{present}</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <XCircle className="w-5 h-5 text-destructive" />
                <span className="font-medium">Absent</span>
              </div>
              <span className="font-bold text-lg">{absent}</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-yellow-500" />
                <span className="font-medium">Late</span>
              </div>
              <span className="font-bold text-lg">{lateDates.length}</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-border p-6 flex flex-col items-center">
          {isLoading ? (
            <div className="h-[400px] flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
          ) : (
            <div className="calendar-wrapper w-full max-w-md mx-auto">
              <style>{`
                .my-present { background-color: #22c55e !important; color: white !important; font-weight: bold; }
                .my-absent { background-color: #ef4444 !important; color: white !important; font-weight: bold; }
                .my-late { background-color: #eab308 !important; color: white !important; font-weight: bold; }
                .rdp { --rdp-cell-size: 45px; margin: 0; }
                .rdp-day_selected { background-color: hsl(var(--primary)) !important; }
              `}</style>
              <DayPicker
                mode="single"
                selected={date}
                onSelect={(d) => d && setDate(d)}
                onMonthChange={setDate}
                month={date}
                modifiers={{
                  present: presentDates,
                  absent: absentDates,
                  late: lateDates,
                }}
                modifiersClassNames={{
                  present: 'my-present',
                  absent: 'my-absent',
                  late: 'my-late'
                }}
                className="w-full"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
