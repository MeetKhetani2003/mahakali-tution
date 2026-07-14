"use client";

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Loader2, PlayCircle, Trophy, Calendar, Plus } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';

export default function StudentCourses() {
  const { user } = useAuth();
  const [courses, setCourses] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  const [requestModalOpen, setRequestModalOpen] = useState(false);
  const [selectedCourseId, setSelectedCourseId] = useState<string>('');
  const [phone, setPhone] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchCourses = () => {
    setIsLoading(true);
    fetch('/api/student/courses')
      .then(res => res.json())
      .then(data => {
        if (!data.error) setCourses(data);
        setIsLoading(false);
      })
      .catch(() => setIsLoading(false));
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const handleRequestEnrollment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone) return toast({ title: "Phone number required", variant: "destructive" });
    
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/admissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          name: user?.name || 'Student',
          email: user?.email,
          phone: phone,
          courseId: selectedCourseId,
          message: 'Requested enrollment from student dashboard.'
        })
      });
      if (res.ok) {
        toast({ title: 'Request Sent!', description: 'An admin will review and approve your enrollment shortly.' });
        setRequestModalOpen(false);
        setPhone('');
      } else {
        toast({ title: 'Request failed', variant: 'destructive' });
      }
    } catch (err) {
      toast({ title: 'Error', variant: 'destructive' });
    }
    setIsSubmitting(false);
  };

  const openRequestModal = (courseId: string) => {
    setSelectedCourseId(courseId);
    setRequestModalOpen(true);
  };

  if (isLoading && courses.length === 0) {
    return <div className="flex justify-center p-20"><Loader2 className="w-12 h-12 animate-spin text-primary" /></div>;
  }

  const enrolledCourses = courses.filter(c => c.isEnrolled);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-heading font-bold text-foreground">My Courses</h1>
        <p className="text-muted-foreground mt-1">View the courses you are currently enrolled in.</p>
      </div>

      {enrolledCourses.length === 0 ? (
        <div className="bg-white rounded-xl border border-border p-12 text-center">
          <Trophy className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
          <h2 className="text-xl font-bold mb-2">No enrolled courses</h2>
          <p className="text-muted-foreground">You are not enrolled in any courses yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 pb-20">
          {enrolledCourses.map(course => (
            <div key={course.id} className="bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 border border-border overflow-hidden flex flex-col group">
              {/* Image Header */}
              <div className="h-48 relative overflow-hidden bg-muted">
                {course.bannerImage ? (
                  <img 
                    src={course.bannerImage} 
                    alt={course.name} 
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" 
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-muted-foreground/50 font-bold bg-gradient-to-br from-primary/5 to-primary/20">
                    No Image
                  </div>
                )}
                
                {/* Floating Badge */}
                <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-md text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg">
                  {course.shortName}
                </div>
              </div>

              {/* Card Body */}
              <div className="p-6 flex-1 flex flex-col">
                <h3 className="font-heading font-bold text-xl leading-tight mb-2 text-gray-900 group-hover:text-primary transition-colors">
                  {course.name}
                </h3>
                <p className="text-sm text-muted-foreground line-clamp-2 mb-6">
                  {course.description || 'Learn the foundational concepts and practical applications.'}
                </p>

                {/* Enrollment Status */}
                <div className="mt-auto">
                  {course.isEnrolled ? (
                    <div className="space-y-4">
                      <div className="flex justify-between items-center text-sm">
                        <span className="font-medium text-muted-foreground">Progress</span>
                        <span className="font-bold text-primary">In Progress</span>
                      </div>
                      <Progress value={25} className="h-2" />
                      
                      <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                        <Calendar className="w-3.5 h-3.5" />
                        Enrolled: {new Date(course.enrolledAt).toLocaleDateString()}
                      </div>

                      <Button className="w-full font-bold group/btn mt-2" size="lg">
                        <PlayCircle className="w-5 h-5 mr-2 group-hover/btn:animate-pulse" /> Continue Learning
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                       <div className="flex items-center gap-2 text-sm font-bold text-gray-700 bg-gray-50 p-3 rounded-lg border border-gray-100">
                        <Calendar className="w-4 h-4 text-primary" />
                        Duration: {course.duration}
                      </div>
                      <Button 
                        variant="outline" 
                        onClick={() => openRequestModal(course.id)}
                        className="w-full font-bold border-primary text-primary hover:bg-primary hover:text-white transition-colors" 
                        size="lg"
                      >
                        <Plus className="w-4 h-4 mr-2" /> Request Enrollment
                      </Button>
                    </div>
                  )}
                </div>

              </div>
            </div>
          ))}
        </div>
      )}

      {/* Request Enrollment Modal */}
      <Dialog open={requestModalOpen} onOpenChange={setRequestModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Request Course Enrollment</DialogTitle>
            <DialogDescription>
              Please provide your phone number to complete the enrollment request. An admin will review and approve your access shortly.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleRequestEnrollment} className="space-y-4 pt-4">
            <div>
              <label className="text-sm font-medium">Phone Number</label>
              <Input 
                required 
                type="tel"
                placeholder="Enter your phone number..." 
                value={phone} 
                onChange={(e) => setPhone(e.target.value)} 
              />
            </div>
            <div className="flex justify-end gap-2 pt-4">
              <Button type="button" variant="outline" onClick={() => setRequestModalOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                Send Request
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
