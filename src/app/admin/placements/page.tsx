"use client";

import React, { useState, useEffect } from 'react';
import { Loader2, Plus, Trash2, Upload, Edit, Briefcase } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';

export default function AdminPlacements() {
  const [items, setItems] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  const [modalOpen, setModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [formData, setFormData] = useState({ name: '', role: '', company: '', package: '', imageUrl: '' });
  const [imageFile, setImageFile] = useState<File | null>(null);

  const fetchItems = () => {
    setIsLoading(true);
    fetch('/api/admin/placements')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setItems(data);
        setIsLoading(false);
      })
      .catch(() => setIsLoading(false));
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const openCreateModal = () => {
    setEditId(null);
    setFormData({ name: '', role: '', company: '', package: '', imageUrl: '' });
    setImageFile(null);
    setModalOpen(true);
  };

  const openEditModal = (item: any) => {
    setEditId(item.id);
    setFormData({ name: item.name, role: item.role, company: item.company, package: item.package, imageUrl: item.imageUrl });
    setImageFile(null);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      let finalImageUrl = formData.imageUrl;

      if (imageFile) {
        const fileData = new FormData();
        fileData.append('file', imageFile);
        
        const uploadRes = await fetch('/api/upload/gridfs', { method: 'POST', body: fileData });
        
        if (uploadRes.ok) {
          const uploadData = await uploadRes.json();
          finalImageUrl = "/api/images/" + uploadData.id;
        } else {
          toast({ title: 'Image Upload Failed', variant: 'destructive' });
          setIsSubmitting(false);
          return;
        }
      }

      const url = editId ? `/api/admin/placements/${editId}` : '/api/admin/placements';
      const method = editId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, imageUrl: finalImageUrl })
      });

      if (res.ok) {
        toast({ title: editId ? "Placement Updated" : "Placement Added" });
        setModalOpen(false);
        fetchItems();
      } else {
        toast({ title: "Operation failed", variant: 'destructive' });
      }
    } catch (err) {
      toast({ title: "Error submitting form", variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this placement record?')) return;
    try {
      const res = await fetch(`/api/admin/placements/${id}`, { method: 'DELETE' });
      if (res.ok) {
        toast({ title: 'Placement Deleted' });
        fetchItems();
      } else {
        toast({ title: 'Failed to delete', variant: 'destructive' });
      }
    } catch (error) {
      toast({ title: 'Error deleting', variant: 'destructive' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-3xl font-heading font-bold text-foreground">Manage Placements</h1>
        <Button onClick={openCreateModal}><Plus className="w-4 h-4 mr-2" /> Add Placement</Button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-border p-6">
        {isLoading ? (
          <div className="flex justify-center p-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
        ) : items.length === 0 ? (
          <div className="text-center p-12 text-muted-foreground flex flex-col items-center">
            <Briefcase className="w-12 h-12 mb-4 opacity-20" />
            <p>No student placements found.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {items.map((item) => (
              <div key={item.id} className="border border-border rounded-xl overflow-hidden hover:shadow-md transition-shadow bg-white p-6 text-center relative group">
                <div className="w-24 h-24 mx-auto rounded-full overflow-hidden mb-4 border-4 border-muted/50 bg-muted/20">
                  {item.imageUrl ? (
                    <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-muted-foreground text-2xl font-bold">
                      {item.name.charAt(0)}
                    </div>
                  )}
                </div>
                <h3 className="font-bold text-lg">{item.name}</h3>
                <p className="text-sm font-semibold text-primary mb-1">{item.role}</p>
                <div className="inline-block bg-muted/50 text-xs px-2 py-1 rounded mb-4">
                  Placed at <strong>{item.company}</strong>
                </div>
                <div className="text-sm font-bold text-green-600 mb-6">{item.package}</div>
                
                <div className="flex justify-center gap-2 border-t border-border pt-4">
                  <Button variant="outline" size="sm" className="text-blue-500 hover:text-blue-700 w-full" onClick={() => openEditModal(item)}>
                    <Edit className="w-3.5 h-3.5 mr-1" /> Edit
                  </Button>
                  <Button variant="outline" size="sm" className="text-red-500 hover:text-red-700 w-full" onClick={() => handleDelete(item.id)}>
                    <Trash2 className="w-3.5 h-3.5 mr-1" /> Delete
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>{editId ? "Edit Placement" : "Add Student Placement"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 pt-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Student Name</label>
              <Input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="e.g. Rahul Sharma" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Company</label>
                <Input required value={formData.company} onChange={e => setFormData({...formData, company: e.target.value})} placeholder="e.g. TCS" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Salary Package</label>
                <Input required value={formData.package} onChange={e => setFormData({...formData, package: e.target.value})} placeholder="e.g. 4.5 LPA" />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Job Role</label>
              <Input required value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})} placeholder="e.g. Software Engineer" />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Student Photo (GridFS)</label>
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
                   formData.imageUrl ? <span className="text-sm">Current image will be replaced</span> :
                   <span className="text-sm">Click to upload photo</span>}
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-4 gap-2 border-t">
              <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                {editId ? "Save Changes" : "Add Placement"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
