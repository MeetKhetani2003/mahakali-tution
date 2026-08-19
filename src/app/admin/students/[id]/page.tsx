"use client";

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Loader2, ArrowLeft, User as UserIcon, BookOpen, FileText, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { format } from 'date-fns';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Plus } from 'lucide-react';

export default function StudentDetails() {
  const { id } = useParams();
  const router = useRouter();
  const [student, setStudent] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [courses, setCourses] = useState<any[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [isEnrolling, setIsEnrolling] = useState(false);
  const [isEnrollModalOpen, setIsEnrollModalOpen] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetch(`/api/students/${id}`)
      .then(res => res.json())
      .then(data => {
        if (!data.error) {
          setStudent(data);
        }
        setIsLoading(false);
      })
      .catch(() => setIsLoading(false));

    fetch('/api/courses')
      .then(res => res.json())
      .then(data => {
        if (!data.error) setCourses(data);
      })
      .catch(console.error);
  }, [id]);

  const handleEnroll = async () => {
    if (!selectedCourseId) return;
    setIsEnrolling(true);
    try {
      const res = await fetch(`/api/students/${id}/enroll`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ courseId: selectedCourseId })
      });
      const data = await res.json();
      if (res.ok) {
        toast({ title: 'Student enrolled successfully!' });
        setStudent({ ...student, enrollments: [...(student.enrollments || []), data] });
        setIsEnrollModalOpen(false);
      } else {
        toast({ title: data.error || 'Failed to enroll', variant: 'destructive' });
      }
    } catch (error) {
      toast({ title: 'An error occurred', variant: 'destructive' });
    }
    setIsEnrolling(false);
  };

  if (isLoading) {
    return <div className="flex justify-center p-20"><Loader2 className="w-10 h-10 animate-spin text-primary" /></div>;
  }

  if (!student) {
    return (
      <div className="text-center p-20">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Student Not Found</h2>
        <Button onClick={() => router.back()}>Go Back</Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full">
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <h1 className="text-2xl font-bold font-heading">Student Profile</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Profile Card */}
        <div className="bg-white rounded-xl shadow-sm border border-border p-6 col-span-1 flex flex-col items-center text-center h-fit">
          <div className="w-32 h-32 rounded-full bg-primary/10 flex items-center justify-center text-primary overflow-hidden mb-4 border-4 border-white shadow-md">
            {student.image ? (
              <img src={student.image} alt={student.name} className="w-full h-full object-cover" />
            ) : (
              <UserIcon className="w-16 h-16" />
            )}
          </div>
          <h2 className="text-xl font-bold text-foreground mb-1">{student.name || 'Unnamed Student'}</h2>
          <p className="text-muted-foreground text-sm mb-6">{student.email}</p>
          
          <div className="w-full bg-muted/30 rounded-lg p-4 text-left space-y-3">
            <div>
              <p className="text-xs text-muted-foreground font-semibold uppercase">Joined Date</p>
              <p className="font-medium">{format(new Date(student.createdAt), 'dd MMM yyyy')}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground font-semibold uppercase">Role</p>
              <p className="font-medium capitalize">{student.role}</p>
            </div>
          </div>
        </div>

        {/* Details & Activity */}
        <div className="col-span-1 md:col-span-2 space-y-6">
          
          {/* Enrolled Courses */}
          <div className="bg-white rounded-xl shadow-sm border border-border overflow-hidden">
            <div className="bg-muted/50 p-4 border-b border-border flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-primary" />
                <h3 className="font-bold text-lg">Enrolled Courses</h3>
              </div>
              <Button size="sm" onClick={() => setIsEnrollModalOpen(true)}>
                <Plus className="w-4 h-4 mr-1" /> Enroll
              </Button>
            </div>
            <div className="p-4">
              {student.enrollments && student.enrollments.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {student.enrollments.map((enrollment: any) => (
                    <div key={enrollment.id} className="border border-border rounded-lg p-4 hover:shadow-md transition-shadow">
                      <div className="flex items-start justify-between">
                        <div>
                          <h4 className="font-bold text-foreground mb-1">{enrollment.course?.name}</h4>
                          <p className="text-xs text-muted-foreground bg-muted inline-block px-2 py-1 rounded">
                            {enrollment.course?.shortName}
                          </p>
                        </div>
                      </div>
                      <p className="text-xs text-muted-foreground mt-4 flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        Enrolled {format(new Date(enrollment.createdAt), 'MMM dd, yyyy')}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground text-center py-8">Student is not enrolled in any courses yet.</p>
              )}
            </div>
          </div>

          {/* Exam Results */}
          <div className="bg-white rounded-xl shadow-sm border border-border overflow-hidden">
            <div className="bg-muted/50 p-4 border-b border-border flex items-center gap-2">
              <FileText className="w-5 h-5 text-secondary" />
              <h3 className="font-bold text-lg">Exam Results</h3>
            </div>
            <div className="p-0">
              {student.examResults && student.examResults.length > 0 ? (
                <table className="w-full text-sm text-left">
                  <thead className="text-xs text-muted-foreground uppercase bg-muted/20 border-b border-border">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Exam Title</th>
                      <th className="px-4 py-3 font-semibold">Course</th>
                      <th className="px-4 py-3 font-semibold">Date</th>
                      <th className="px-4 py-3 font-semibold text-right">Score</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {student.examResults.map((result: any) => {
                      const percentage = (result.score / result.totalMarks) * 100;
                      return (
                        <tr key={result.id}>
                          <td className="px-4 py-3 font-medium">{result.exam?.title}</td>
                          <td className="px-4 py-3 text-muted-foreground">{result.exam?.course?.shortName}</td>
                          <td className="px-4 py-3 text-muted-foreground">{format(new Date(result.submittedAt), 'MMM dd, yyyy')}</td>
                          <td className="px-4 py-3 text-right">
                            <span className={"inline-flex items-center justify-center px-2 py-1 rounded-full text-xs font-bold " + (percentage >= 40 ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800")}>
                              {result.score} / {result.totalMarks}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              ) : (
                <p className="text-muted-foreground text-center py-8">No exam results available.</p>
              )}
            </div>
          </div>

        </div>
      </div>

      <Dialog open={isEnrollModalOpen} onOpenChange={setIsEnrollModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Enroll Student in Course</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <div>
              <label className="text-sm font-medium mb-1 block">Select Course</label>
              <Select value={selectedCourseId} onValueChange={setSelectedCourseId}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a course..." />
                </SelectTrigger>
                <SelectContent>
                  {courses.map(course => (
                    <SelectItem key={course.id} value={course.id}>{course.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex justify-end gap-2 pt-4">
              <Button variant="outline" onClick={() => setIsEnrollModalOpen(false)}>Cancel</Button>
              <Button onClick={handleEnroll} disabled={!selectedCourseId || isEnrolling}>
                {isEnrolling ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                Enroll Student
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
