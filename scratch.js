const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const courses = await prisma.course.findMany();
  console.log('Courses in DB:');
  courses.forEach(c => {
    console.log(`- [${c.id}] ${c.name}`);
  });
}

main().catch(console.error).finally(() => prisma.$disconnect());
