const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
async function test() {
  try {
    const c = await prisma.course.findUnique({
      where: { id: "6a562637a88213ea3decfa94" },
      include: {
        _count: { select: { enrollments: true } }
      }
    });
    console.log(c);
  } catch (e) {
    console.error('ERROR:', e.message);
  }
}
test().finally(() => process.exit(0));
