import NextAuth from 'next-auth';
import GoogleProvider from 'next-auth/providers/google';
import CredentialsProvider from 'next-auth/providers/credentials';
import { PrismaAdapter } from '@next-auth/prisma-adapter';
import { prisma } from '@/lib/prisma';

export const authOptions = {
  adapter: PrismaAdapter(prisma),
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLECLIENTID as string,
      clientSecret: process.env.GOOGLECLIENTSECRET as string,
    }),
    CredentialsProvider({
      name: 'Admin Credentials',
      credentials: {
        email: { label: 'Email', type: 'text' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;
        
        // Check against static env credentials
        if (
          credentials.email === process.env.ADMIN_EMAIL &&
          credentials.password === process.env.ADMIN_PASSWORD
        ) {
          return {
            id: 'admin-static-id',
            name: 'Super Admin',
            email: process.env.ADMIN_EMAIL,
            role: 'admin',
          };
        }

        if (credentials.email === 'student' && credentials.password === 'student') {
          return {
            id: 'test-student-id',
            name: 'Test Student',
            email: 'test@student.com',
            role: 'student',
          };
        }
        
        return null;
      },
    }),
  ],
  session: {
    strategy: 'jwt' as const,
  },
  callbacks: {
    async jwt({ token, user }: any) {
      if (user) {
        token.role = user.role || 'student';
        token.id = user.id;

        // Auto-enroll if they have approved admissions but weren't signed up yet
        if (user.email && user.id !== 'admin-static-id') {
          try {
            if (user.id === 'test-student-id') {
              const firstCourse = await prisma.course.findFirst();
              if (firstCourse) {
                const existing = await prisma.enrollment.findUnique({
                  where: { userId_courseId: { userId: user.id, courseId: firstCourse.id } }
                });
                if (!existing) {
                  await prisma.enrollment.create({
                    data: { userId: user.id, courseId: firstCourse.id }
                  });
                }
              }
            }

            const admissions = await prisma.admission.findMany({
              where: { email: user.email, status: 'enrolled', courseId: { not: null } }
            });
            
            for (const ad of admissions) {
              if (ad.courseId) {
                const existing = await prisma.enrollment.findUnique({
                  where: { userId_courseId: { userId: user.id, courseId: ad.courseId } }
                });
                if (!existing) {
                  await prisma.enrollment.create({
                    data: { userId: user.id, courseId: ad.courseId }
                  });
                }
              }
            }
          } catch (e) {
            console.error('Auto-enrollment error:', e);
          }
        }
      }
      return token;
    },
    async session({ session, token }: any) {
      if (session?.user) {
        (session.user as any).role = token.role;
        (session.user as any).id = token.id;
      }
      return session;
    },
  },
  pages: {
    signIn: '/login',
  },
  secret: process.env.NEXTAUTH_SECRET,
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
