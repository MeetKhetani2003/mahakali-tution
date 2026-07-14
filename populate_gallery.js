const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const images = [
    { title: 'Computer Lab Session', imageUrl: '/gallery_lab.png' },
    { title: 'Graduation Ceremony', imageUrl: '/gallery_grad.png' },
    { title: 'Modern Facilities', imageUrl: '/generated_images/modern-lab.jpg' },
    { title: 'Campus Environment', imageUrl: '/generated_images/hero-bg.jpg' }
  ];

  for (const img of images) {
    await prisma.galleryItem.create({ data: img });
    console.log('Added:', img.title);
  }
  
  const existingTeachers = await prisma.user.updateMany({
    where: { role: 'teacher' },
    data: { role: 'student' }
  });
}
main().then(() => process.exit(0)).catch(console.error);