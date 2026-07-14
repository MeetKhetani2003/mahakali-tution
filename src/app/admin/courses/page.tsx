"use client";

import React, { useState, useEffect } from 'react';
import { Loader2, Plus, Trash2, Upload, Edit } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';

export default function AdminCourses() {
  const [courses, setCourses] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  const [modalOpen, setModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editCourseId, setEditCourseId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '', shortName: '', duration: '', description: '', bannerImage: '', overview: '', curriculum: '', careerImpact: ''
  });
  const [imageFile, setImageFile] = useState<File | null>(null);

  const fetchCourses = () => {
    setIsLoading(true);
    fetch('/api/courses')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setCourses(data);
        setIsLoading(false);
      })
      .catch(() => setIsLoading(false));
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const openCreateModal = () => {
    setEditCourseId(null);
    setFormData({ name: '', shortName: '', duration: '', description: '', bannerImage: '', overview: '', curriculum: '', careerImpact: '' });
    setImageFile(null);
    setModalOpen(true);
  };

  const openEditModal = (course: any) => {
    setEditCourseId(course.id);
    setFormData({
      name: course.name || '',
      shortName: course.shortName || '',
      duration: course.duration || '',
      description: course.description || '',
      bannerImage: course.bannerImage || '',
      overview: course.overview || '',
      curriculum: course.curriculum || '',
      careerImpact: course.careerImpact || ''
    });
    setImageFile(null);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      let finalBannerImage = formData.bannerImage;

      if (imageFile) {
        const fileData = new FormData();
        fileData.append('file', imageFile);
        
        const uploadRes = await fetch('/api/upload/gridfs', {
          method: 'POST',
          body: fileData
        });
        
        if (uploadRes.ok) {
          const uploadData = await uploadRes.json();
          finalBannerImage = "/api/images/" + uploadData.id;
        } else {
          toast({ title: 'Image Upload Failed', variant: 'destructive' });
          setIsSubmitting(false);
          return;
        }
      }

      const url = editCourseId ? `/api/courses/${editCourseId}` : '/api/courses';
      const method = editCourseId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, bannerImage: finalBannerImage })
      });

      if (res.ok) {
        toast({ title: editCourseId ? "Course Updated" : "Course Created" });
        setModalOpen(false);
        fetchCourses();
      } else {
        toast({ title: "Operation failed", variant: 'destructive' });
      }
    } catch (err) {
      toast({ title: "Error submitting course", variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this course?')) return;
    try {
      const res = await fetch(`/api/courses/${id}`, { method: 'DELETE' });
      if (res.ok) {
        toast({ title: 'Course Deleted' });
        fetchCourses();
      } else {
        toast({ title: 'Failed to delete course', variant: 'destructive' });
      }
    } catch (error) {
      toast({ title: 'Error deleting course', variant: 'destructive' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-3xl font-heading font-bold text-foreground">Manage Courses</h1>
        <Button onClick={openCreateModal}><Plus className="w-4 h-4 mr-2" /> Add Course</Button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-border p-6">
        {isLoading ? (
          <div className="flex justify-center p-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
        ) : courses.length === 0 ? (
          <div className="text-center p-12 text-muted-foreground">No courses found.</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((course) => (
              <div key={course.id} className="border border-border rounded-xl overflow-hidden hover:shadow-md transition-shadow bg-white flex flex-col">
                <div className="h-40 bg-muted/50 relative">
                  {course.bannerImage ? (
                    <img src={course.bannerImage} alt={course.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-muted-foreground">No Image</div>
                  )}
                  <span className="absolute top-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded font-bold backdrop-blur-sm">
                    {course.shortName}
                  </span>
                </div>
                <div className="p-4 flex-grow flex flex-col">
                  <h3 className="font-bold text-lg mb-1">{course.name}</h3>
                  <p className="text-sm text-muted-foreground mb-4 flex-grow">{course.description || 'No description provided.'}</p>
                  <div className="flex justify-between items-center pt-4 border-t border-border mt-auto">
                    <span className="text-sm font-semibold bg-primary/10 text-primary px-2 py-1 rounded">
                      {course.duration}
                    </span>
                    <div className="flex gap-2">
                      <Button variant="ghost" size="icon" className="text-blue-500 hover:text-blue-700 hover:bg-blue-50" onClick={() => openEditModal(course)}>
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="text-red-500 hover:text-red-700 hover:bg-red-50" onClick={() => handleDelete(course.id)}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>{editCourseId ? "Edit Course" : "Add New Course"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 pt-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2 col-span-2">
                <label className="text-sm font-medium">Course Name</label>
                <Input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="e.g. Advanced Java Programming" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Short Code</label>
                <Input required value={formData.shortName} onChange={e => setFormData({...formData, shortName: e.target.value})} placeholder="e.g. JAVA" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Duration</label>
                <Input required value={formData.duration} onChange={e => setFormData({...formData, duration: e.target.value})} placeholder="e.g. 6 Months" />
              </div>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Description</label>
              <Textarea value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} placeholder="Brief course description..." rows={3} />
            </div>

                        <div className="space-y-2">
              <label className="text-sm font-medium">Program Overview (Optional)</label>
              <Textarea value={formData.overview} onChange={e => setFormData({...formData, overview: e.target.value})} placeholder="Detailed overview of the program..." rows={3} />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Curriculum (Optional)</label>
              <Textarea value={formData.curriculum} onChange={e => setFormData({...formData, curriculum: e.target.value})} placeholder="E.g. Week 1: Basics, Week 2: Advanced..." rows={4} />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Career Impact (Optional)</label>
              <Textarea value={formData.careerImpact} onChange={e => setFormData({...formData, careerImpact: e.target.value})} placeholder="Job roles, salaries, etc..." rows={3} />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Course Banner (GridFS)</label>
              <div className="border-2 border-dashed border-border rounded-lg p-4 text-center hover:bg-muted/50 transition-colors cursor-pointer relative">
                <Input 
                  type="file" 
                  accept="image/*" 
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  onChange={e => {
                    if (e.target.files && e.target.files[0]) {
                      setImageFile(e.target.files[0]);
                    }
                  }}
                />
                <div className="flex flex-col items-center justify-center text-muted-foreground pointer-events-none">
                  <Upload className="w-6 h-6 mb-2" />
                  {imageFile ? <span className="text-primary font-medium">{imageFile.name}</span> : 
                   formData.bannerImage ? <span>Current image will be replaced if new file uploaded</span> :
                   <span>Click to upload image</span>}
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-4 gap-2 border-t">
              <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                {editCourseId ? "Update Course" : "Create Course"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
