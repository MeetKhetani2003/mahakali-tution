"use client";

import React from 'react';
import { useParams } from 'next/navigation';
import { useGetBlogPost } from '@/lib/api-mock';
import { getGetBlogPostQueryKey } from '@/lib/api-mock';
import Link from 'next/link';
;
import { Loader2, Calendar, User, ChevronLeft, Tag } from 'lucide-react';

export default function BlogPost() {
  const { id } = useParams();
  const postId = parseInt((id as string) || '0', 10);
  
  const { data: post, isLoading } = useGetBlogPost(postId, {
    query: { enabled: !!postId, queryKey: getGetBlogPostQueryKey(postId) }
  });

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex justify-center items-center">
        <Loader2 className="w-10 h-10 text-primary animate-spin" />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-[60vh] flex flex-col justify-center items-center text-center px-4">
        <h2 className="text-2xl font-bold">Post not found</h2>
        <Link href="/blog" className="text-primary mt-4 hover:underline">Back to Blog</Link>
      </div>
    );
  }

  return (
    <div className="pb-20 bg-muted/20 min-h-screen">
      <div className="bg-sidebar py-12 border-b-[6px] border-secondary">
        <div className="container mx-auto px-4 max-w-4xl">
          <Link href="/blog" className="inline-flex items-center gap-2 text-sidebar-foreground/60 hover:text-white mb-8 text-sm font-medium transition-colors">
            <ChevronLeft className="w-4 h-4" /> Back to all posts
          </Link>
          
          {post.category && (
            <span className="bg-secondary text-secondary-foreground text-xs font-bold px-3 py-1 rounded uppercase tracking-wider mb-6 inline-block">
              {post.category}
            </span>
          )}
          
          <h1 className="text-3xl md:text-5xl font-heading font-bold text-white mb-6 leading-tight">
            {post.title}
          </h1>
          
          <div className="flex flex-wrap items-center gap-6 text-sidebar-foreground/80 text-sm font-medium">
            <span className="flex items-center gap-2"><Calendar className="w-4 h-4 text-secondary" /> {new Date(post.publishedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
            <span className="flex items-center gap-2"><User className="w-4 h-4 text-secondary" /> {post.authorName || 'Admin'}</span>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 mt-10 max-w-4xl">
        <div className="bg-white rounded-2xl shadow-sm border border-border overflow-hidden">
          {post.coverImage && (
            <div className="w-full aspect-[21/9] bg-muted relative">
              <img src={post.coverImage} alt={post.title} className="w-full h-full object-cover" />
            </div>
          )}
          
          <div className="p-8 md:p-12">
            {post.excerpt && (
              <p className="text-xl text-muted-foreground leading-relaxed mb-10 font-medium italic border-l-4 border-secondary pl-6">
                "{post.excerpt}"
              </p>
            )}
            
            <div className="prose prose-lg max-w-none prose-headings:font-heading prose-headings:font-bold prose-headings:text-foreground prose-a:text-primary prose-img:rounded-xl">
              {/* For a real app, use a markdown parser or rich text renderer here */}
              <div dangerouslySetInnerHTML={{ __html: post.content.replace(/\n/g, '<br/>') }} />
            </div>

            {post.tags && post.tags.length > 0 && (
              <div className="mt-12 pt-8 border-t border-border flex flex-wrap items-center gap-2">
                <Tag className="w-5 h-5 text-muted-foreground mr-2" />
                {post.tags.map((tag: string) => (
                  <span key={tag} className="bg-muted text-muted-foreground px-3 py-1 rounded-md text-sm font-medium">
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
