"use client";

import React from 'react';
import { useListBlogPosts } from '@/lib/api-mock';
import Link from 'next/link';
;
import { Calendar, User, ArrowRight, Loader2 } from 'lucide-react';

export default function Blog() {
  const { data: postsData, isLoading } = useListBlogPosts();
  const posts = postsData?.posts || [];

  return (
    <div className="pb-20 bg-muted/20 min-h-screen">
      <div className="bg-sidebar py-16 text-center border-b-[6px] border-secondary">
        <div className="container mx-auto px-4">
          <h1 className="text-4xl md:text-5xl font-heading font-bold text-white mb-4">Tech Blog</h1>
          <p className="text-sidebar-foreground/80 max-w-2xl mx-auto text-lg">
            Latest news, insights, and updates from the world of technology and education.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 mt-12">
        {isLoading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-10 h-10 text-primary animate-spin" />
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-xl border border-border">
            <h3 className="text-xl font-bold text-foreground">No posts yet</h3>
            <p className="text-muted-foreground">Check back later for exciting tech content.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {posts.map(post => (
              <div key={post.id} className="bg-white rounded-2xl overflow-hidden shadow-sm border border-border hover:shadow-md transition-shadow group flex flex-col">
                <div className="aspect-[16/9] bg-muted relative overflow-hidden">
                  {post.coverImage ? (
                    <img src={post.coverImage} alt={post.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-primary/5 text-primary/30">
                      <span className="font-heading font-bold text-xl">MCA</span>
                    </div>
                  )}
                  {post.category && (
                    <span className="absolute top-4 left-4 bg-secondary text-secondary-foreground text-xs font-bold px-3 py-1 rounded uppercase tracking-wider shadow-sm">
                      {post.category}
                    </span>
                  )}
                </div>
                <div className="p-6 flex-1 flex flex-col">
                  <div className="flex items-center gap-4 text-xs text-muted-foreground font-medium mb-3">
                    <span className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5" /> {new Date(post.publishedAt).toLocaleDateString()}</span>
                    <span className="flex items-center gap-1.5"><User className="w-3.5 h-3.5" /> {post.authorName || 'Admin'}</span>
                  </div>
                  <h2 className="text-xl font-heading font-bold text-foreground mb-3 group-hover:text-primary transition-colors line-clamp-2">
                    {post.title}
                  </h2>
                  <p className="text-muted-foreground text-sm line-clamp-3 mb-6 flex-1">
                    {post.excerpt || post.content.substring(0, 150) + '...'}
                  </p>
                  <Link 
                    href={`/blog/${post.id}`}
                    className="inline-flex items-center gap-2 text-primary font-bold text-sm hover:underline mt-auto"
                  >
                    Read Article <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
