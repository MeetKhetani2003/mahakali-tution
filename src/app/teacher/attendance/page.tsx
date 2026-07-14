"use client";

import React, { useState } from 'react';
import { useListCourses, useListEnrollments, useMarkAttendance } from '@/lib/api-mock';
import { Loader2, Save } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';

export default function TeacherAttendance() {
  const { toast } = useToast();
  const { data: coursesData } = useListCourses({ assignedOnly: true });
  const markMutation = useMarkAttendance();

  const [selectedCourse, setSelectedCourse] = useState<string>('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [attendance, setAttendance] = useState<Record<number, 'present' | 'absent' | 'late'>>({});

  const courseId = selectedCourse ? parseInt(selectedCourse) : undefined;
  
  const { data: enrollmentsData, isLoading: isLoadingStudents } = useListEnrollments(
    { courseId },
    { query: { enabled: !!courseId } }
  );

  const students = enrollmentsData || [];

  const handleStatusChange = (studentId: number, status: 'present' | 'absent' | 'late') => {
    setAttendance(prev => ({ ...prev, [studentId]: status }));
  };

  const handleSaveAll = () => {
    if (!courseId) return;

    // Default unmarked to present
    const payload = students.map(s => ({
      studentId: s.studentId,
      courseId,
      date,
      status: attendance[s.studentId] || 'present'
    }));

    // In a real app, we'd send the array if the backend supports batch,
    // or loop through. The generated API expects one AttendanceInput.
    // We will loop through them sequentially for this demo.
    
    Promise.all(payload.map(data => markMutation.mutateAsync({ data })))
      .then(() => {
        toast({ title: "Attendance Saved", description: `Recorded for ${payload.length} students on ${date}` });
      })
      .catch(() => {
        toast({ title: "Error", description: "Failed to save some records", variant: "destructive" });
      });
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-3xl font-heading font-bold text-foreground">Mark Attendance</h1>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-border p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div>
            <label className="text-sm font-semibold mb-1 block">Select Course</label>
            <Select onValueChange={setSelectedCourse} value={selectedCourse}>
              <SelectTrigger>
                <SelectValue placeholder="Choose a course" />
              </SelectTrigger>
              <SelectContent>
                {coursesData?.map(c => (
                  <SelectItem key={c.id} value={c.id.toString()}>{c.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="text-sm font-semibold mb-1 block">Date</label>
            <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
        </div>

        {!selectedCourse ? (
          <div className="text-center py-12 text-muted-foreground border-2 border-dashed border-border rounded-lg">
            Please select a course to view students.
          </div>
        ) : isLoadingStudents ? (
          <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
        ) : students.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground border-2 border-dashed border-border rounded-lg">
            No students enrolled in this course.
          </div>
        ) : (
          <div className="space-y-6">
            <div className="border border-border rounded-lg overflow-hidden">
              <table className="w-full text-sm text-left">
                <thead className="bg-muted text-muted-foreground border-b border-border">
                  <tr>
                    <th className="px-4 py-3 font-semibold w-12">#</th>
                    <th className="px-4 py-3 font-semibold">Student Name</th>
                    <th className="px-4 py-3 font-semibold text-center w-64">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {students.map((s, idx) => {
                    const status = attendance[s.studentId] || 'present';
                    return (
                      <tr key={s.id} className="hover:bg-muted/30">
                        <td className="px-4 py-3 text-muted-foreground">{idx + 1}</td>
                        <td className="px-4 py-3 font-medium">{s.studentName}</td>
                        <td className="px-4 py-3">
                          <div className="flex justify-center bg-muted/50 p-1 rounded-lg">
                            <button
                              onClick={() => handleStatusChange(s.studentId, 'present')}
                              className={`flex-1 py-1.5 px-2 rounded-md text-xs font-bold transition-colors ${status === 'present' ? 'bg-green-500 text-white shadow-sm' : 'text-muted-foreground hover:bg-muted'}`}
                            >
                              P
                            </button>
                            <button
                              onClick={() => handleStatusChange(s.studentId, 'absent')}
                              className={`flex-1 py-1.5 px-2 rounded-md text-xs font-bold transition-colors ${status === 'absent' ? 'bg-red-500 text-white shadow-sm' : 'text-muted-foreground hover:bg-muted'}`}
                            >
                              A
                            </button>
                            <button
                              onClick={() => handleStatusChange(s.studentId, 'late')}
                              className={`flex-1 py-1.5 px-2 rounded-md text-xs font-bold transition-colors ${status === 'late' ? 'bg-yellow-500 text-white shadow-sm' : 'text-muted-foreground hover:bg-muted'}`}
                            >
                              L
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <Button onClick={handleSaveAll} disabled={markMutation.isPending} className="w-full font-bold">
              {markMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
              Save Attendance
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
