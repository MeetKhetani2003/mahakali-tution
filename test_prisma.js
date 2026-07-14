const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
async function run() {
  try {
    const students = await prisma.user.findMany({
      where: { role: 'student' },
      select: {
        id: true,
        name: true,
        email: true,
        image: true,
        createdAt: true,
        _count: {
          select: { enrollments: true, examResults: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
    console.log(students);
  } catch (e) {
    console.error('ERROR:', e.message);
  }
}
run().finally(() => process.exit(0));
