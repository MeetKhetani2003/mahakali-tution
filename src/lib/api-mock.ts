import { useQuery } from '@tanstack/react-query';
export type User = { id: string; name: string; email: string; role: 'student' | 'teacher' | 'admin'; avatar?: string; phone?: string; address?: string; registrationNumber?: string; joinedDate?: string; [key: string]: any };
export const CourseInputDurationUnit = { MONTHS: 'MONTHS', WEEKS: 'WEEKS' } as const;
export type CourseInputDurationUnit = typeof CourseInputDurationUnit[keyof typeof CourseInputDurationUnit];

const createMockQuery = (defaultData: any = []) => (...args: any[]) => ({ data: defaultData, isLoading: false, isError: false, isSuccess: true, error: null, refetch: () => {} });
const createMockMutation = () => () => ({ mutate: (data: any, options?: any) => { if (options?.onSuccess) options.onSuccess(); }, mutateAsync: async (data: any) => data, isPending: false });

export const useGetMe = (options?: any) => {
  let user: User | null = null;
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('authToken');
    const userStr = localStorage.getItem('authUser');
    if (token && userStr) {
      try {
        user = JSON.parse(userStr);
      } catch(e) {}
    }
  }

  return { 
    data: user, 
    isLoading: false, 
    isError: false, 
    isSuccess: true, 
    error: null, 
    refetch: () => {} 
  };
};;
export const useLogin = () => ({
  mutate: (payload: any, options?: any) => {
    const email = payload.data?.email || '';
    let role = 'student';
    if (email.includes('admin')) role = 'admin';
    else if (email.includes('teacher')) role = 'teacher';
    
    const dummyData = {
      token: 'mock-jwt-token',
      user: {
        id: '1',
        name: email.split('@')[0] || 'Test User',
        email: email,
        role: role
      }
    };
    if (options?.onSuccess) options.onSuccess(dummyData);
  },
  mutateAsync: async (payload: any) => ({ token: 'mock-jwt-token', user: { id: '1', name: 'Test', email: payload.data?.email, role: 'student' } }),
  isPending: false
});
export const useVerifyCertificate = createMockQuery({ id: 1, studentName: 'Mock Student', certificateNumber: '123' });
export const useSubmitAdmission = createMockMutation();

export const useGetBlogPost = createMockQuery({ id: 1, title: 'Mock Post', content: 'Mock Content' });
export const getGetBlogPostQueryKey = (id: string | number) => ['blog', id];

export const useGetCourse = createMockQuery({ id: 1, title: 'Mock Course', description: 'Description' });
export const getGetCourseQueryKey = (id: string | number) => ['course', id];

export const useGetExam = createMockQuery({ id: 1, title: 'Mock Exam' });
export const getGetExamQueryKey = (id: string | number) => ['exam', id];

export const useListBlogPosts = createMockQuery();
export const useListCourses = (options?: { assignedOnly?: boolean }) => {
  return useQuery({
    queryKey: ['courses', options?.assignedOnly],
    queryFn: async () => {
      const url = options?.assignedOnly ? '/api/courses?assigned=true' : '/api/courses';
      const res = await fetch(url);
      if (!res.ok) throw new Error('Failed to fetch courses');
      return res.json();
    }
  });
};
export const useListTestimonials = createMockQuery();
export const useListGallery = createMockQuery();
export const useListPlacements = createMockQuery();
export const useListNotifications = createMockQuery();
export const useListResults = createMockQuery();
export const useListAssignments = createMockQuery();
export const useListExams = createMockQuery();
export const useListEnrollments = createMockQuery();
export const useListAttendance = createMockQuery();
export const useListCertificates = createMockQuery();
export const useListUsers = createMockQuery();
export const useListAdmissions = createMockQuery();

export const useUpdateAssignment = createMockMutation();
export const useCreateAssignment = createMockMutation();
export const useSubmitExam = createMockMutation();
export const useMarkAttendance = createMockMutation();
export const useMarkNotificationRead = createMockMutation();
export const useCreatePlacement = createMockMutation();
export const useDeletePlacement = createMockMutation();
export const useCreateCourse = createMockMutation();
export const useDeleteCourse = createMockMutation();
export const useCreateUser = createMockMutation();
export const useUpdateUser = createMockMutation();
export const useDeleteUser = createMockMutation();
export const useUpdateAdmission = createMockMutation();

export const useGetStudentStats = createMockQuery({ totalCourses: 0, averageAttendance: 0 });
export const useGetAdminStats = createMockQuery({ totalStudents: 0, totalTeachers: 0, revenue: 0 });
export const useGetCoursePopularity = createMockQuery();
export const useGetMonthlyAdmissions = createMockQuery();


