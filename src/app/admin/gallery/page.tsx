"use client";

import React, { useState, useEffect } from 'react';
import { Loader2, Plus, Trash2, Upload, Edit, ImageIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';

export default function AdminGallery() {
  const [items, setItems] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  const [modalOpen, setModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [formData, setFormData] = useState({ title: '', imageUrl: '' });
  const [imageFile, setImageFile] = useState<File | null>(null);

  const fetchItems = () => {
    setIsLoading(true);
    fetch('/api/admin/gallery')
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
    setFormData({ title: '', imageUrl: '' });
    setImageFile(null);
    setModalOpen(true);
  };

  const openEditModal = (item: any) => {
    setEditId(item.id);
    setFormData({ title: item.title, imageUrl: item.imageUrl });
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

      if (!finalImageUrl) {
        toast({ title: 'Please select an image', variant: 'destructive' });
        setIsSubmitting(false);
        return;
      }

      const url = editId ? `/api/admin/gallery/${editId}` : '/api/admin/gallery';
      const method = editId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, imageUrl: finalImageUrl })
      });

      if (res.ok) {
        toast({ title: editId ? "Gallery Image Updated" : "Gallery Image Added" });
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
    if (!confirm('Are you sure you want to delete this image?')) return;
    try {
      const res = await fetch(`/api/admin/gallery/${id}`, { method: 'DELETE' });
      if (res.ok) {
        toast({ title: 'Image Deleted' });
        fetchItems();
      } else {
        toast({ title: 'Failed to delete image', variant: 'destructive' });
      }
    } catch (error) {
      toast({ title: 'Error deleting image', variant: 'destructive' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-3xl font-heading font-bold text-foreground">Manage Gallery</h1>
        <Button onClick={openCreateModal}><Plus className="w-4 h-4 mr-2" /> Add Image</Button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-border p-6">
        {isLoading ? (
          <div className="flex justify-center p-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
        ) : items.length === 0 ? (
          <div className="text-center p-12 text-muted-foreground flex flex-col items-center">
            <ImageIcon className="w-12 h-12 mb-4 opacity-20" />
            <p>No gallery images found.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {items.map((item) => (
              <div key={item.id} className="border border-border rounded-xl overflow-hidden hover:shadow-md transition-shadow bg-white flex flex-col group relative">
                <div className="aspect-video bg-muted/50 relative overflow-hidden">
                  {item.imageUrl ? (
                    <img src={item.imageUrl} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-muted-foreground">No Image</div>
                  )}
                </div>
                <div className="p-4 flex justify-between items-center bg-white border-t border-border">
                  <h3 className="font-bold text-sm truncate pr-4">{item.title}</h3>
                  <div className="flex gap-1 shrink-0">
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-blue-500 hover:text-blue-700 hover:bg-blue-50" onClick={() => openEditModal(item)}>
                      <Edit className="w-3.5 h-3.5" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500 hover:text-red-700 hover:bg-red-50" onClick={() => handleDelete(item.id)}>
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>{editId ? "Edit Image" : "Add Gallery Image"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 pt-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Image Title / Caption</label>
              <Input required value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} placeholder="e.g. Modern Computer Labs" />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Photo (GridFS Upload)</label>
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
                   <span className="text-sm">Click to upload image</span>}
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-4 gap-2 border-t">
              <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                {editId ? "Save Changes" : "Upload Image"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
