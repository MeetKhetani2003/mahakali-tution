"use client";

import React, { useState, useEffect } from 'react';
import { Loader2, Plus, Trash2, Check, User, Edit } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';

export default function AdminTeachers() {
  const [teachers, setTeachers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const [modalOpen, setModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [allCourses, setAllCourses] = useState<any[]>([]);
  
  const [selectedUserId, setSelectedUserId] = useState<string>('');
  const [selectedCourseIds, setSelectedCourseIds] = useState<string[]>([]);
  
  const { toast } = useToast();

  const fetchTeachers = () => {
    setIsLoading(true);
    fetch('/api/admin/teachers')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setTeachers(data);
        setIsLoading(false);
      })
      .catch(() => setIsLoading(false));
  };

  useEffect(() => {
    fetchTeachers();
    
    // Fetch users for dropdown
    fetch('/api/admin/users/search')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setAllUsers(data);
      });
      
    // Fetch courses for checkboxes
    fetch('/api/courses')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setAllCourses(data);
      });
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUserId) {
      toast({ title: 'Please select a user', variant: 'destructive' });
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/admin/teachers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: selectedUserId,
          courseIds: selectedCourseIds
        })
      });

      if (res.ok) {
        toast({ title: "Teacher Assigned Successfully" });
        setModalOpen(false);
        setSelectedUserId('');
        setSelectedCourseIds([]);
        fetchTeachers();
      } else {
        toast({ title: "Failed to assign teacher", variant: 'destructive' });
      }
    } catch (err) {
      toast({ title: "Error assigning teacher", variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (teacher: any) => {
    setSelectedUserId(teacher.id);
    if (teacher.teaching && Array.isArray(teacher.teaching)) {
      setSelectedCourseIds(teacher.teaching.map((t: any) => t.courseId));
    } else {
      setSelectedCourseIds([]);
    }
    setModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to remove this teacher's role? (They will become a student again)")) {
      try {
        const res = await fetch(`/api/admin/teachers/${id}`, { method: 'DELETE' });
        if (res.ok) {
          toast({ title: "Teacher Removed" });
          fetchTeachers();
        } else {
          toast({ title: "Failed to remove teacher", variant: 'destructive' });
        }
      } catch (err) {
        toast({ title: "Error removing teacher", variant: 'destructive' });
      }
    }
  };

  const toggleCourse = (courseId: string) => {
    setSelectedCourseIds(prev => 
      prev.includes(courseId) 
        ? prev.filter(id => id !== courseId)
        : [...prev, courseId]
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-3xl font-heading font-bold text-foreground">Manage Teachers</h1>
        <Button onClick={() => { setSelectedUserId(''); setSelectedCourseIds([]); setModalOpen(true); }}>
          <Plus className="w-4 h-4 mr-2" /> Assign Teacher
        </Button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-border overflow-hidden">
        {isLoading ? (
          <div className="flex justify-center p-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
        ) : teachers.length === 0 ? (
          <div className="text-center p-12 text-muted-foreground">No teachers found. Assign one to get started!</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-muted/50 border-b border-border">
                <tr>
                  <th className="text-left p-4 font-semibold text-sm">Teacher</th>
                  <th className="text-left p-4 font-semibold text-sm">Email</th>
                  <th className="text-left p-4 font-semibold text-sm">Assigned Courses</th>
                  <th className="text-right p-4 font-semibold text-sm">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {teachers.map((teacher: any) => (
                  <tr key={teacher.id} className="hover:bg-muted/50 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center overflow-hidden border border-primary/20">
                          {teacher.image ? (
                            <img src={teacher.image} alt={teacher.name} className="w-full h-full object-cover" />
                          ) : (
                            <User className="w-5 h-5 text-primary" />
                          )}
                        </div>
                        <span className="font-semibold text-gray-900">{teacher.name || 'Unnamed Teacher'}</span>
                      </div>
                    </td>
                    <td className="p-4 text-sm text-gray-600">{teacher.email}</td>
                    <td className="p-4">
                      <div className="flex flex-wrap gap-2">
                        {teacher.teaching && teacher.teaching.length > 0 ? (
                          teacher.teaching.map((t: any) => (
                            <span key={t.courseId} className="bg-blue-50 text-blue-600 text-xs font-bold px-2 py-1 rounded border border-blue-100">
                              {t.course?.shortName || t.course?.name || 'Unknown Course'}
                            </span>
                          ))
                        ) : (
                          <span className="text-xs text-gray-400 italic">No courses assigned</span>
                        )}
                      </div>
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="icon" className="text-blue-500 hover:text-blue-700 hover:bg-blue-50" onClick={() => handleEdit(teacher)}>
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="text-red-500 hover:text-red-700 hover:bg-red-50" onClick={() => handleDelete(teacher.id)}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Assign Role: Teacher</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCreate} className="space-y-6 pt-4">
            
            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-700">1. Select User</label>
              <select 
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                value={selectedUserId}
                onChange={(e) => setSelectedUserId(e.target.value)}
                required
              >
                <option value="" disabled>-- Select a student to upgrade --</option>
                {allUsers.map(user => (
                  <option key={user.id} value={user.id}>
                    {user.name || 'Unnamed'} ({user.email}) {user.role === 'teacher' ? '- Already Teacher' : ''}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-3">
              <label className="text-sm font-bold text-gray-700">2. Assign Courses</label>
              <div className="grid grid-cols-1 gap-2 max-h-[200px] overflow-y-auto pr-2 custom-scrollbar">
                {allCourses.length === 0 ? (
                  <div className="text-sm text-gray-500 italic">No courses available.</div>
                ) : (
                  allCourses.map(course => (
                    <div 
                      key={course.id} 
                      className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${selectedCourseIds.includes(course.id) ? 'border-primary bg-primary/5' : 'border-gray-200 hover:bg-gray-50'}`}
                      onClick={() => toggleCourse(course.id)}
                    >
                      <div className={`w-5 h-5 rounded flex items-center justify-center border ${selectedCourseIds.includes(course.id) ? 'bg-primary border-primary' : 'border-gray-300 bg-white'}`}>
                        {selectedCourseIds.includes(course.id) && <Check className="w-3 h-3 text-white" />}
                      </div>
                      <div>
                        <div className="font-semibold text-sm text-gray-900">{course.name}</div>
                        <div className="text-xs text-gray-500">{course.shortName}</div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t pt-4">
              <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={isSubmitting || !selectedUserId}>
                {isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                Save Teacher
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
