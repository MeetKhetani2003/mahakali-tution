"use client";

import React from 'react';
import { useListNotifications, useMarkNotificationRead } from '@/lib/api-mock';
import { Loader2, Bell, Info, CheckCircle2, AlertTriangle, FileText, Award } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function StudentNotifications() {
  const { data: notifsData, isLoading, refetch } = useListNotifications();
  const markReadMutation = useMarkNotificationRead();

  if (isLoading) return <div className="flex justify-center p-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;

  const notifications = notifsData || [];

  const handleMarkRead = (id: number) => {
    markReadMutation.mutate({ id }, {
      onSuccess: () => refetch()
    });
  };

  const getIcon = (type: string) => {
    switch(type) {
      case 'info': return <Info className="w-5 h-5 text-blue-500" />;
      case 'success': return <CheckCircle2 className="w-5 h-5 text-green-500" />;
      case 'warning': return <AlertTriangle className="w-5 h-5 text-yellow-500" />;
      case 'assignment': return <FileText className="w-5 h-5 text-orange-500" />;
      case 'exam':
      case 'certificate': return <Award className="w-5 h-5 text-purple-500" />;
      default: return <Bell className="w-5 h-5 text-gray-500" />;
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-heading font-bold text-foreground">Notifications</h1>
      </div>

      {notifications.length === 0 ? (
        <div className="bg-white rounded-xl border border-border p-12 text-center">
          <Bell className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
          <h2 className="text-xl font-bold mb-2">All Caught Up!</h2>
          <p className="text-muted-foreground">You have no new notifications.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {notifications.map(n => (
            <div key={n.id} className={`bg-white rounded-xl border p-5 flex gap-4 transition-colors ${n.isRead ? 'border-border opacity-70' : 'border-primary shadow-sm'}`}>
              <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center shrink-0">
                {getIcon(n.type)}
              </div>
              <div className="flex-1">
                <div className="flex justify-between items-start mb-1">
                  <h3 className="font-bold text-foreground">{n.title}</h3>
                  <span className="text-xs text-muted-foreground">{new Date(n.createdAt).toLocaleDateString()}</span>
                </div>
                <p className="text-sm text-muted-foreground mb-3">{n.message}</p>
                {!n.isRead && (
                  <Button variant="outline" size="sm" onClick={() => handleMarkRead(n.id)} disabled={markReadMutation.isPending}>
                    Mark as Read
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
