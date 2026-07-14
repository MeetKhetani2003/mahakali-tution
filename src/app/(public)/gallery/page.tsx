"use client";

import React, { useState } from 'react';
import { useListGallery } from '@/lib/api-mock';
import { Loader2, Image as ImageIcon, PlayCircle } from 'lucide-react';
import { Dialog, DialogContent } from '@/components/ui/dialog';

export default function Gallery() {
  const [category, setCategory] = useState<string>('all');
  const [selectedMedia, setSelectedMedia] = useState<{url: string, type: string, title: string} | null>(null);
  
  const { data: galleryData, isLoading } = useListGallery(
    category !== 'all' ? { category } : undefined
  );

  const gallery = galleryData || [];
  
  const categories = [
    { id: 'all', label: 'All Photos' },
    { id: 'events', label: 'Events' },
    { id: 'seminars', label: 'Seminars' },
    { id: 'computer_lab', label: 'Computer Lab' },
    { id: 'certificates', label: 'Certificates' },
    { id: 'celebrations', label: 'Celebrations' },
    { id: 'videos', label: 'Videos' }
  ];

  return (
    <div className="pb-20 bg-white min-h-screen">
      {/* Page Header */}
      <div className="bg-sidebar py-16 text-center border-b-[6px] border-secondary relative overflow-hidden">
        <div className="container mx-auto px-4 relative z-10">
          <h1 className="text-4xl md:text-5xl font-heading font-bold text-white mb-4">Photo Gallery</h1>
          <p className="text-sidebar-foreground/80 max-w-2xl mx-auto text-lg">
            Glimpses of life, learning, and celebrations at Mahakali Computer Academy.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 mt-12">
        {/* Filters */}
        <div className="flex flex-wrap justify-center gap-2 mb-12">
          {categories.map(cat => (
            <button
              key={cat.id}
              onClick={() => setCategory(cat.id)}
              className={`px-5 py-2 rounded-full font-medium text-sm transition-all ${
                category === cat.id 
                  ? 'bg-primary text-primary-foreground shadow-md' 
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-10 h-10 text-primary animate-spin" />
          </div>
        ) : gallery.length === 0 ? (
          <div className="text-center py-20 bg-muted/30 rounded-xl border border-border border-dashed">
            <ImageIcon className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-foreground">No media found</h3>
            <p className="text-muted-foreground">Select a different category or check back later.</p>
          </div>
        ) : (
          <div className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-6 space-y-6">
            {gallery.map((item) => (
              <div 
                key={item.id} 
                className="break-inside-avoid relative rounded-xl overflow-hidden group cursor-pointer border border-border/50 shadow-sm"
                onClick={() => setSelectedMedia({ url: item.mediaUrl, type: item.mediaType, title: item.title })}
              >
                {item.mediaType === 'video' ? (
                  <div className="aspect-video bg-black flex items-center justify-center relative">
                    <img src={`https://img.youtube.com/vi/${extractYoutubeId(item.mediaUrl)}/maxresdefault.jpg`} alt={item.title} className="w-full h-full object-cover opacity-70" onError={(e) => e.currentTarget.style.display = 'none'} />
                    <PlayCircle className="w-16 h-16 text-white absolute" />
                  </div>
                ) : (
                  <img src={item.mediaUrl} alt={item.title} className="w-full object-cover" loading="lazy" />
                )}
                
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end">
                  <div className="p-4 w-full">
                    <span className="text-xs font-bold text-secondary uppercase tracking-wider mb-1 block">
                      {item.category.replace('_', ' ')}
                    </span>
                    <h3 className="text-white font-medium truncate">{item.title}</h3>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox */}
      <Dialog open={!!selectedMedia} onOpenChange={() => setSelectedMedia(null)}>
        <DialogContent className="max-w-5xl bg-black border-border p-0 overflow-hidden rounded-xl">
          {selectedMedia && (
            <div className="relative w-full h-full min-h-[50vh] flex flex-col">
              <div className="p-4 bg-black/50 text-white absolute top-0 left-0 right-0 z-10 flex justify-between items-center">
                <h3 className="font-medium">{selectedMedia.title}</h3>
              </div>
              <div className="flex-1 flex items-center justify-center p-0 bg-black/90">
                {selectedMedia.type === 'video' ? (
                  <iframe 
                    src={`https://www.youtube.com/embed/${extractYoutubeId(selectedMedia.url)}?autoplay=1`} 
                    className="w-full aspect-video" 
                    allowFullScreen
                    allow="autoplay; encrypted-media"
                  />
                ) : (
                  <img src={selectedMedia.url} alt={selectedMedia.title} className="max-w-full max-h-[85vh] object-contain" />
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function extractYoutubeId(url: string) {
  const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([^&]{11})/);
  return match ? match[1] : '';
}
