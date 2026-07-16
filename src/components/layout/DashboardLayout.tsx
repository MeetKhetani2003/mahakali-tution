"use client";

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
;
import { useAuth } from '@/contexts/AuthContext';
import { 
  LogOut, 
  LayoutDashboard, 
  BookOpen, 
  CalendarCheck, 
  FileText, 
  Award, 
  Users, 
  Settings,
  Bell,
  Menu,
  GraduationCap,
  Briefcase,
  Image as ImageIcon,
  MessageSquare
} from 'lucide-react';
const logoPath = '/image_1784024029441.png';;

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
}

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = React.useState(false);

  // Define nav items based on role
  let navItems: NavItem[] = [];
  const normalizedRole = user?.role?.toLowerCase() || '';
  
  if (normalizedRole === 'student') {
    navItems = [
      { label: 'Dashboard', href: '/student/dashboard', icon: LayoutDashboard },
      { label: 'My Courses', href: '/student/courses', icon: BookOpen },
      { label: 'Attendance', href: '/student/attendance', icon: CalendarCheck },
      { label: 'Assignments', href: '/student/assignments', icon: FileText },
      { label: 'Exams', href: '/student/exams', icon: Award },
      { label: 'Results', href: '/student/results', icon: Award },
      { label: 'Certificates', href: '/student/certificates', icon: Award },
      { label: 'Profile', href: '/student/profile', icon: Users },
      { label: 'Notifications', href: '/student/notifications', icon: Bell },
    ];
  } else if (normalizedRole === 'teacher') {
    navItems = [
      { label: 'Dashboard', href: '/teacher/dashboard', icon: LayoutDashboard },
      { label: 'Attendance', href: '/teacher/attendance', icon: CalendarCheck },
      { label: 'Assignments', href: '/teacher/assignments', icon: FileText },
      { label: 'Exams', href: '/teacher/exams', icon: Award },
      { label: 'Students', href: '/teacher/students', icon: Users },
      { label: 'Results', href: '/teacher/results', icon: Award },
    ];
  } else if (normalizedRole === 'admin') {
    navItems = [
      { label: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
      { label: 'Students', href: '/admin/students', icon: GraduationCap },
      { label: 'Teachers', href: '/admin/teachers', icon: Users },
      { label: 'Courses', href: '/admin/courses', icon: BookOpen },
      { label: 'Admissions', href: '/admin/admissions', icon: FileText },
      { label: 'Fees', href: '/admin/fees', icon: Award },
      { label: 'Attendance', href: '/admin/attendance', icon: CalendarCheck },
      { label: 'Assignments', href: '/admin/assignments', icon: FileText },
      { label: 'Exams & Questions', href: '/admin/exams', icon: Award },
      { label: 'Results', href: '/admin/results', icon: Award },
      { label: 'Marksheets', href: '/admin/marksheets', icon: FileText },
      { label: 'Certificates', href: '/admin/certificates', icon: Award },
      { label: 'Placements', href: '/admin/placements', icon: Briefcase },
      { label: 'Gallery', href: '/admin/gallery', icon: ImageIcon },
      { label: 'Blog', href: '/admin/blog', icon: FileText },
      { label: 'Testimonials', href: '/admin/testimonials', icon: MessageSquare },
      { label: 'Settings', href: '/admin/settings', icon: Settings },
    ];
  }

  const roleColors: Record<string, string> = {
    admin: 'bg-sidebar', // Dark blue
    teacher: 'bg-blue-900',
    student: 'bg-blue-800'
  };

  const bgClass = normalizedRole ? roleColors[normalizedRole] : 'bg-sidebar';

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside 
        className={`fixed inset-y-0 left-0 z-50 w-64 ${bgClass} text-sidebar-foreground transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static flex flex-col ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 flex items-center justify-between px-4 border-b border-white/10 shrink-0">
          <Link href="/" className="flex items-center gap-2 group">
            <img src={logoPath} alt="Logo" className="w-8 h-8 object-contain bg-white rounded p-0.5" />
            <span className="font-heading font-bold text-lg tracking-tight">MCA Portal</span>
          </Link>
        </div>
        
        <div className="flex-1 overflow-y-auto py-4 px-3 space-y-1 custom-scrollbar">
          <div className="mb-6 px-3">
            <p className="text-xs text-sidebar-foreground/50 uppercase font-semibold tracking-wider">
              {user?.role} Portal
            </p>
          </div>
          
          {navItems.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors text-sm font-medium ${
                  isActive 
                    ? 'bg-secondary text-secondary-foreground shadow-sm' 
                    : 'text-sidebar-foreground/80 hover:bg-white/10 hover:text-white'
                }`}
              >
                <item.icon className={`w-5 h-5 ${isActive ? 'text-secondary-foreground' : 'text-sidebar-foreground/60'}`} />
                {item.label}
              </Link>
            );
          })}
        </div>

        <div className="p-4 border-t border-white/10 shrink-0">
          <div className="flex items-center gap-3 mb-4 px-2">
            <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-secondary-foreground font-bold text-lg">
              {user?.name?.charAt(0) || 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-white truncate">{user?.name}</p>
              <p className="text-xs text-sidebar-foreground/60 truncate">{user?.email}</p>
            </div>
          </div>
          <button 
            onClick={logout}
            className="w-full flex items-center gap-2 justify-center px-4 py-2 bg-white/5 hover:bg-white/10 text-white rounded-lg transition-colors text-sm font-medium"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile Header */}
        <header className="h-16 bg-white border-b border-border flex items-center justify-between px-4 lg:hidden shrink-0 sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setSidebarOpen(true)}
              className="p-2 -ml-2 text-muted-foreground hover:text-foreground"
            >
              <Menu className="w-6 h-6" />
            </button>
            <span className="font-heading font-bold text-primary">MCA Portal</span>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-6 lg:p-8 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
