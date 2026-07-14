const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const coursesData = [
  { name: 'Basic Computer Course', shortName: 'BCC', duration: '3 months', bannerImage: '/banners/course_bcc.png' },
  { name: 'Advance Diploma in Computer Application', shortName: 'ADCA', duration: '1 Year', bannerImage: '/banners/course_adca.png' },
  { name: 'Diploma In Computer Application', shortName: 'DCA', duration: '6 months', bannerImage: '/banners/course_dca.png' },
  { name: 'Certificate Course in Desktop Publishing', shortName: 'DTP', duration: '3 months', bannerImage: '/banners/course_dtp.png' },
  { name: 'Certificate Course in Tally Prime +GST', shortName: 'Tally', duration: '3 months', bannerImage: '/banners/course_tally.png' },
  { name: 'Certificate Course in C Language', shortName: 'c', duration: '3 months', bannerImage: '/banners/course_c_lang.png' },
  { name: 'Certificate Course in java', shortName: 'java', duration: '3 months', bannerImage: '/banners/course_java.png' },
  { name: 'Certificate Course in python', shortName: 'python', duration: '3 months', bannerImage: '/banners/course_python.png' },
  { name: 'Certificate Course in Photoshop', shortName: 'Photoshop', duration: '3 months', bannerImage: '/banners/course_photoshop.png' },
  { name: 'Certificate Course in Coreldraw', shortName: 'Coreldraw', duration: '3 months', bannerImage: '/banners/course_coreldraw.png' },
  { name: 'Course on Computer Concept', shortName: 'CCC', duration: '3 months', bannerImage: '/banners/course_ccc.png' },
  { name: 'Certificate in Microsoft Office', shortName: 'MS Office', duration: '3 months', bannerImage: '/banners/course_ms_office.png' },
  { name: 'Certificate in C & C++', shortName: 'C++', duration: '3 months', bannerImage: '/banners/course_cpp.png' },
  { name: 'Certificate in Data Entry Operator', shortName: 'CDEO', duration: '6 months', bannerImage: '/banners/course_data_entry.png' },
  { name: 'Spoken English', shortName: 'SE', duration: '3 Months', bannerImage: '/banners/course_bcc.png' }, 
  { name: 'Certificate in Fashion Designing', shortName: 'CFD', duration: '3 Months', bannerImage: '/banners/course_photoshop.png' }, 
  { name: 'Certificate in Beautician Course', shortName: 'Beautician', duration: '3 Months', bannerImage: '/banners/course_tally.png' }, 
  { name: 'Certificate in Cutting Tailoring', shortName: 'CCT', duration: '3 Months', bannerImage: '/banners/course_dtp.png' }, 
  { name: 'Certificate in Hardware & Internet', shortName: 'Hardware', duration: '6 months', bannerImage: '/banners/course_c_lang.png' }, 
  { name: 'Certificate in Cyber Security', shortName: 'CCS', duration: '6 months', bannerImage: '/banners/course_python.png' }, 
  { name: 'Diploma in Web Designing', shortName: 'DWD', duration: '6 months', bannerImage: '/banners/course_dca.png' }, 
  { name: 'Certificate in Digital Marketing', shortName: 'Digital Marketing', duration: '3 months', bannerImage: '/banners/course_coreldraw.png' }, 
  { name: 'Certificate in Artificial Intelligence', shortName: 'AI', duration: '3 months', bannerImage: '/banners/course_java.png' } 
];

async function main() {
  console.log('Start seeding...');
  
  const adminEmail = 'admin@mahakali.com'; 
  const existingAdmin = await prisma.user.findUnique({ where: { email: adminEmail } });
  
  if (!existingAdmin) {
    await prisma.user.create({
      data: {
        name: 'Super Admin',
        email: adminEmail,
        role: 'admin',
      },
    });
    console.log('Created admin user: ' + adminEmail);
  }

  await prisma.course.deleteMany();

  for (const c of coursesData) {
    const course = await prisma.course.create({
      data: {
        name: c.name,
        shortName: c.shortName,
        duration: c.duration,
        bannerImage: c.bannerImage,
        description: 'Learn ' + c.name + ' in ' + c.duration + ' with expert guidance at Mahakali Academy.',
      }
    });
    console.log('Created course: ' + course.name);
  }
  
  console.log('Seeding finished.');
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
