const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const coursesData = [
  {
    "name": "Basic Computer Course",
    "shortName": "BCC",
    "duration": "3 months",
    "bannerImage": "/banners/course_bcc.png",
    "curriculum": "1. Computer Fundamentals\n2. Hardware & Software Basics\n3. Windows Operating System\n4. Typing Practice (English & Gujarati)\n5. File & Folder Management\n6. MS Word\n7. MS Excel (Basic)\n8. MS PowerPoint\n9. Internet & Web Browsing\n10. E-Mail (Gmail)\n11. Search Engine (Google)\n12. Google Drive\n13. Google Docs\n14. Digital Payments (UPI, BHIM, Net Banking)\n15. DigiLocker & Online Government Services\n16. Cyber Security & Safe Internet\n17. Printing & PDF Basics\n18. BCC Exam Preparation (Theory + Practical)",
    "careerImpact": "• Qualify for entry-level office and clerical jobs\n• Build confidence in everyday digital tasks and workflows\n• Serve as a strong foundation for advanced computer courses"
  },
  {
    "name": "Advance Diploma in Computer Application",
    "shortName": "ADCA",
    "duration": "1 Year",
    "bannerImage": "/banners/course_adca.png",
    "curriculum": "1. Computer Fundamentals\n2. Windows Operating System\n3. English & Gujarati Typing\n4. MS Word (Advanced)\n5. MS Excel (Advanced)\n6. MS PowerPoint\n7. MS Access\n8. Internet & E-Mail\n9. Google Workspace (Docs, Sheets, Slides, Drive)\n10. Tally Prime with GST\n11. Accounting Fundamentals\n12. CorelDRAW\n13. Adobe Photoshop\n14. Basic Video Editing\n15. HTML & CSS (Web Design Basics)\n16. Basic C Programming\n17. Python Basics\n18. Digital Marketing Basics\n19. Cyber Security\n20. AI Tools (ChatGPT, Gemini, Canva AI)\n21. Project Work\n22. Interview Preparation & Job Guidance",
    "careerImpact": "• Highly sought after for office administration and management roles\n• Unlock opportunities as a Junior Accountant or Data Analyst\n• Develop a comprehensive skill set for diverse IT career paths"
  },
  {
    "name": "Diploma In Computer Application",
    "shortName": "DCA",
    "duration": "6 months",
    "bannerImage": "/banners/course_dca.png",
    "curriculum": "1. Computer Fundamentals\n2. Windows Operating System\n3. English & Gujarati Typing\n4. MS Word\n5. MS Excel\n6. MS PowerPoint\n7. MS Access (Basic)\n8. Internet & Web Browsing\n9. E-Mail (Gmail)\n10. Google Workspace (Docs, Sheets, Slides, Drive)\n11. Tally Prime (Basic)\n12. GST Basics\n13. Adobe Photoshop (Basic)\n14. HTML & CSS (Basic Web Design)\n15. Cyber Security & Safe Internet\n16. AI Tools (ChatGPT, Gemini, Canva AI)\n17. Practical Project\n18. Exam Preparation",
    "careerImpact": "• Perfect for securing roles as a Computer Operator or Office Assistant\n• Gain proficiency in essential office productivity tools\n• Enhance your employability in both public and private sectors"
  },
  {
    "name": "Certificate Course in Desktop Publishing",
    "shortName": "DTP",
    "duration": "3 months",
    "bannerImage": "/banners/course_dtp.png",
    "curriculum": "1. Computer Fundamentals\n2. English & Gujarati Typing\n3. CorelDRAW\n4. Adobe Photoshop\n5. Adobe PageMaker / Adobe InDesign\n6. Gujarati & English Font Management\n7. Logo Design\n8. Visiting Card Design\n9. Pamphlet & Flyer Design\n10. Brochure Design\n11. Banner & Flex Design\n12. Box & Packaging Design\n13. Social Media Post Design\n14. Print Setup & Color Management\n15. PDF Creation & Print Output\n16. Live Design Projects",
    "careerImpact": "• Start a career as a Graphic Designer or DTP Operator\n• Work in advertising agencies, publishing houses, and print media\n• Opportunity to start your own freelance design business"
  },
  {
    "name": "Certificate Course in Tally Prime +GST",
    "shortName": "Tally",
    "duration": "3 months",
    "bannerImage": "/banners/course_tally.png",
    "curriculum": "1. Introduction to Accounting\n2. Accounting Principles\n3. Introduction to Tally Prime\n4. Company Creation & Configuration\n5. Ledger & Group Creation\n6. Stock Management\n7. Purchase & Sales Entry\n8. Payment, Receipt & Contra Voucher\n9. Bank Reconciliation (BRS)\n10. GST Basics\n11. GST Purchase & Sales Entries\n12. GST Reports (GSTR-1, GSTR-3B)\n13. TDS (Tax Deducted at Source)\n14. TCS (Tax Collected at Source)\n15. Payroll Management\n16. MIS Reports\n17. Balance Sheet & Profit & Loss\n18. Data Backup & Restore\n19. Practical Business Accounting\n20. Live Project & Interview Preparation",
    "careerImpact": "• High demand for Junior Accountants and Billing Executives\n• Crucial skill for managing accounts in retail, wholesale, and corporate sectors\n• Master GST filing and compliance to boost your professional value"
  },
  {
    "name": "Certificate Course in C Language",
    "shortName": "c",
    "duration": "3 months",
    "bannerImage": "/banners/course_c_lang.png",
    "curriculum": "1. Introduction to Programming\n2. C Language Basics\n3. Variables & Data Types\n4. Operators & Expressions\n5. Input & Output (printf, scanf)\n6. Conditional Statements (if, if-else, switch)\n7. Loops (for, while, do-while)\n8. Functions\n9. Arrays (1D & 2D)\n10. Strings\n11. Pointers\n12. Structures & Unions\n13. File Handling\n14. Dynamic Memory Allocation\n15. Debugging & Error Handling\n16. Pattern Programs\n17. Logic Building Programs\n18. Mini Project\n19. Practical & Interview Questions",
    "careerImpact": "• Lay the groundwork for a career in software engineering\n• Develop strong logical and algorithmic problem-solving skills\n• Essential prerequisite for learning higher-level languages like C++ and Java"
  },
  {
    "name": "Certificate Course in java",
    "shortName": "java",
    "duration": "3 months",
    "bannerImage": "/banners/course_java.png",
    "curriculum": "1. Introduction to Java\n2. JDK Installation & IDE Setup\n3. Variables & Data Types\n4. Operators\n5. Input & Output\n6. Conditional Statements\n7. Loops\n8. Methods (Functions)\n9. Arrays\n10. Strings\n11. Object-Oriented Programming (OOP)\n12. Classes & Objects\n13. Encapsulation\n14. Inheritance\n15. Polymorphism\n16. Abstraction & Interfaces\n17. Exception Handling\n18. File Handling\n19. Collections Framework\n20. JDBC (Database Connectivity)\n21. GUI Programming (Swing/JavaFX)\n22. Mini Project\n23. Interview Questions & Practical",
    "careerImpact": "• Become an enterprise software developer or backend engineer\n• Massive demand in corporate IT and mobile app development (Android)\n• Command high salaries in global tech companies"
  },
  {
    "name": "Certificate Course in python",
    "shortName": "python",
    "duration": "3 months",
    "bannerImage": "/banners/course_python.png",
    "curriculum": "1. Introduction to Python\n2. Python Installation & IDE Setup\n3. Variables & Data Types\n4. Operators\n5. Input & Output\n6. Conditional Statements\n7. Loops\n8. Functions\n9. Lists, Tuples, Sets & Dictionaries\n10. Strings\n11. File Handling\n12. Object-Oriented Programming (OOP)\n13. Exception Handling\n14. Modules & Packages\n15. MySQL Database Connectivity\n16. Introduction to APIs\n17. Data Analysis (NumPy & Pandas - Basic)\n18. Data Visualization (Matplotlib - Basic)\n19. Python for AI & Automation (Basic)\n20. Mini Project\n21. Interview Questions & Practical",
    "careerImpact": "• Open doors to careers in Data Science, AI, and Machine Learning\n• High demand for automation engineers and backend web developers\n• One of the most sought-after and highly-paid programming languages globally"
  },
  {
    "name": "Certificate Course in Photoshop",
    "shortName": "Photoshop",
    "duration": "3 months",
    "bannerImage": "/banners/course_photoshop.png",
    "curriculum": "1. Introduction to Photoshop\n2. Photoshop Interface & Workspace\n3. New File & Document Setup\n4. Selection Tools\n5. Crop, Resize & Transform\n6. Layers & Layer Styles\n7. Brush Tool & Painting\n8. Color Correction & Adjustment\n9. Photo Retouching\n10. Background Remove & Replace\n11. Photo Manipulation\n12. Text Tool & Typography\n13. Poster & Banner Design\n14. Social Media Post Design\n15. Photo Album & Wedding Design\n16. Advertisement Design\n17. Logo Mockup & Product Mockup\n18. Print Setup & Export (JPG, PNG, PDF)\n19. Live Projects\n20. Practical Assignments",
    "careerImpact": "• Essential for roles in graphic design, photography, and digital marketing\n• Work as a photo editor, UI/UX designer, or social media content creator\n• High potential for freelance projects and creative entrepreneurship"
  },
  {
    "name": "Certificate Course in Coreldraw",
    "shortName": "Coreldraw",
    "duration": "3 months",
    "bannerImage": "/banners/course_coreldraw.png",
    "curriculum": "1. Introduction to CorelDRAW\n2. Interface & Workspace\n3. Drawing Tools\n4. Shapes & Object Editing\n5. Fill, Outline & Color Management\n6. Text Tool & Typography\n7. Node Editing & Curves\n8. Image Import & Trace\n9. Logo Design\n10. Visiting Card Design\n11. Pamphlet & Flyer Design\n12. Brochure Design\n13. Banner & Flex Design\n14. Box & Packaging Design\n15. Sticker & Label Design\n16. Social Media Post Design\n17. Print Setup & PDF Export\n18. Live Projects\n19. Practical Assignments",
    "careerImpact": "• Primary tool for roles in the printing and packaging industry\n• Become a specialized logo and brand identity designer\n• Work with sign makers, apparel designers, and advertising agencies"
  },
  {
    "name": "Course on Computer Concept",
    "shortName": "CCC",
    "duration": "3 months",
    "bannerImage": "/banners/course_ccc.png",
    "curriculum": "1. Introduction to Computer\n2. Computer Hardware & Software\n3. Windows Operating System\n4. Typing Practice (English & Gujarati)\n5. MS Word\n6. MS Excel\n7. MS PowerPoint\n8. Internet & Web Browsing\n9. E-Mail (Gmail)\n10. Google Drive\n11. Google Docs\n12. Google Sheets\n13. Google Slides\n14. Digital Payments (UPI, BHIM, Net Banking)\n15. DigiLocker\n16. PDF Tools\n17. Cyber Security & Safe Internet\n18. Basic AI Tools (ChatGPT, Gemini)\n19. e-Governance Services\n20. CCC Exam Preparation (MCQ + Practical)",
    "careerImpact": "• Mandatory certification for many government jobs and clerical exams\n• Essential for basic digital literacy in modern workplaces\n• Qualify for roles requiring standardized computer competency"
  },
  {
    "name": "Certificate in Microsoft Office",
    "shortName": "MS Office",
    "duration": "3 months",
    "bannerImage": "/banners/course_ms_office.png",
    "curriculum": "1. Introduction to Microsoft Office\n2. Microsoft Word\n3. Microsoft Excel\n4. Microsoft PowerPoint\n5. Microsoft Access\n6. Microsoft Outlook\n7. OneDrive & File Sharing\n8. Document Formatting\n9. Excel Formulas & Functions\n10. Charts & Pivot Tables\n11. PowerPoint Animations & Presentations\n12. Database Basics (Access)\n13. Email Management (Outlook)\n14. Print & PDF Export\n15. Practical Projects\n16. Interview & Office Work Practice",
    "careerImpact": "• The most universally required skill for any corporate or office job\n• Work as an Executive Assistant, Office Administrator, or Data Clerk\n• Drastically improve your day-to-day productivity and efficiency"
  },
  {
    "name": "Certificate in C & C++",
    "shortName": "C++",
    "duration": "3 months",
    "bannerImage": "/banners/course_cpp.png",
    "curriculum": "1. Introduction to Programming\n2. C Language Fundamentals\n3. Variables & Data Types\n4. Operators\n5. Input & Output\n6. Conditional Statements\n7. Loops\n8. Functions\n9. Arrays & Strings\n10. Pointers\n11. Structures & Unions\n12. File Handling\n13. Introduction to C++\n14. Classes & Objects\n15. Encapsulation\n16. Inheritance\n17. Polymorphism\n18. Exception Handling\n19. Mini Project\n20. Practical & Interview Preparation",
    "careerImpact": "• Essential for roles in game development, systems programming, and high-performance computing\n• Master Object-Oriented Programming (OOP) concepts\n• Preferred language for competitive programming and technical interviews"
  },
  {
    "name": "Certificate in Data Entry Operator",
    "shortName": "CDEO",
    "duration": "6 months",
    "bannerImage": "/banners/course_data_entry.png",
    "curriculum": "1. Computer Fundamentals\n2. English Typing\n3. Gujarati Typing\n4. Windows Operating System\n5. MS Word\n6. MS Excel\n7. MS PowerPoint\n8. Internet & Web Browsing\n9. E-Mail (Gmail & Outlook)\n10. File & Folder Management\n11. Printing, Scanning & PDF\n12. Data Entry Techniques\n13. Excel Formulas & Data Management\n14. Digital Payments & Online Forms\n15. Cyber Security & Data Safety\n16. Office Documentation\n17. Practical Office Work\n18. Interview Preparation",
    "careerImpact": "• Immediate job placements in BPOs, corporate back-offices, and data centers\n• Master high-speed typing and accurate data management\n• Consistent and stable entry-level career path"
  },
  {
    "name": "Spoken English",
    "shortName": "SE",
    "duration": "3 Months",
    "bannerImage": "/banners/course_bcc.png",
    "curriculum": "1. English Grammar Basics\n2. Vocabulary Building\n3. Daily Conversation\n4. Greetings & Introductions\n5. Question & Answer Practice\n6. Sentence Formation\n7. Speaking Practice\n8. Listening Skills\n9. Reading Skills\n10. Writing Skills\n11. Interview Preparation\n12. Telephone Conversation\n13. Office & Business English\n14. Public Speaking\n15. Group Discussion\n16. Personality Development\n17. Confidence Building\n18. Practical Activities",
    "careerImpact": "• Overcome communication barriers and boost your confidence in professional settings\n• Essential for roles in customer service, sales, BPOs, and corporate management\n• Improve your chances in job interviews and global career opportunities"
  },
  {
    "name": "Certificate in Fashion Designing",
    "shortName": "CFD",
    "duration": "3 Months",
    "bannerImage": "/banners/course_photoshop.png",
    "curriculum": "1. Introduction to Fashion Designing\n2. Fashion Sketching\n3. Body Measurement\n4. Pattern Making\n5. Fabric Cutting\n6. Stitching Techniques\n7. Fabric Knowledge\n8. Color Theory & Design\n9. Garment Construction\n10. Ladies Wear Designing\n11. Men's Wear Designing\n12. Kids Wear Designing\n13. Embroidery & Decorative Work\n14. Boutique Management\n15. Fashion Business Basics\n16. Practical Projects\n17. Portfolio Development\n18. Certification & Career Guidance",
    "careerImpact": "• Start your own boutique or fashion brand\n• Work as a fashion designer, stylist, or pattern maker in the apparel industry\n• Tap into the lucrative and ever-growing global fashion market"
  },
  {
    "name": "Certificate in Beautician Course",
    "shortName": "Beautician",
    "duration": "3 Months",
    "bannerImage": "/banners/course_tally.png",
    "curriculum": "1. Introduction to Beauty Care\n2. Skin Care & Facial\n3. Clean-up & Bleach\n4. Basic & Bridal Makeup\n5. Eye Makeup Techniques\n6. Hair Care & Hair Spa\n7. Hair Cutting & Styling\n8. Hair Coloring\n9. Manicure\n10. Pedicure\n11. Waxing & Threading\n12. Mehndi Design\n13. Bridal Grooming\n14. Salon Hygiene & Safety\n15. Salon Management\n16. Practical Training\n17. Portfolio Development\n18. Certification & Career Guidance",
    "careerImpact": "• High demand for professional makeup artists and salon specialists\n• Open your own beauty parlor or wellness center\n• Work in the bridal, entertainment, and fashion industries"
  },
  {
    "name": "Certificate in Cutting Tailoring",
    "shortName": "CCT",
    "duration": "3 Months",
    "bannerImage": "/banners/course_dtp.png",
    "curriculum": "1. Introduction to Tailoring\n2. Body Measurement\n3. Pattern Making\n4. Fabric Cutting\n5. Fabric Knowledge\n6. Hand Stitching\n7. Sewing Machine Operation\n8. Ladies Wear Stitching\n9. Men's Wear Stitching\n10. Kids Wear Stitching\n11. Blouse & Kurti Stitching\n12. Pant & Shirt Stitching\n13. Alteration & Finishing\n14. Designer Dress Making\n15. Boutique Management\n16. Practical Projects\n17. Portfolio Development\n18. Certification & Career Guidance",
    "careerImpact": "• Become a professional tailor or garment constructor\n• Start an independent alteration or custom clothing business\n• Work in garment manufacturing and export houses"
  },
  {
    "name": "Certificate in Hardware & Internet",
    "shortName": "Hardware",
    "duration": "6 months",
    "bannerImage": "/banners/course_c_lang.png",
    "curriculum": "1. Introduction to Computer Hardware\n2. Computer Parts Identification\n3. PC Assembling & Disassembling\n4. BIOS & CMOS Settings\n5. Operating System Installation (Windows)\n6. Software Installation & Drivers\n7. Computer Troubleshooting\n8. Internet Basics\n9. Web Browsing & Search Techniques\n10. E-Mail (Gmail & Outlook)\n11. Networking Basics (LAN, Wi-Fi)\n12. Modem & Router Configuration\n13. Antivirus & Cyber Security\n14. Cloud Storage (Google Drive, OneDrive)\n15. Printer & Scanner Installation\n16. Data Backup & Recovery\n17. Practical Hardware Projects\n18. Hardware Technician Skills",
    "careerImpact": "• Become a highly demanded IT Support Specialist or Hardware Technician\n• Work in tech repair centers, corporate IT helpdesks, and network administration\n• Start an independent computer repair and maintenance business"
  },
  {
    "name": "Certificate in Cyber Security",
    "shortName": "CCS",
    "duration": "6 months",
    "bannerImage": "/banners/course_python.png",
    "curriculum": "1. Introduction to Cyber Security\n2. Network Security Basics\n3. Password Security & Authentication\n4. Malware, Virus & Ransomware\n5. Phishing & Social Engineering\n6. Firewall & Antivirus\n7. Cloud Security\n8. Email Security\n9. Web & Browser Security\n10. Mobile Security\n11. Digital Payment Security\n12. Data Protection & Privacy\n13. Ethical Hacking Basics\n14. Cyber Crime Awareness\n15. Security Tools (Basic)\n16. Risk Assessment & Prevention\n17. Practical Lab & Case Studies\n18. Certification & Career Guidance",
    "careerImpact": "• Enter one of the fastest-growing and highest-paid IT sectors\n• Work as a Security Analyst, Ethical Hacker, or Network Defender\n• Protect corporate networks and data from global cyber threats"
  },
  {
    "name": "Diploma in Web Designing",
    "shortName": "DWD",
    "duration": "6 months",
    "bannerImage": "/banners/course_dca.png",
    "curriculum": "1. Introduction to Web Designing\n2. Internet & Web Basics\n3. HTML5\n4. CSS3\n5. JavaScript Basics\n6. Responsive Web Design\n7. Images, Icons & Multimedia\n8. Navigation & Layout Design\n9. Bootstrap Framework\n10. Forms & Validation\n11. UI/UX Design Basics\n12. Domain & Web Hosting\n13. Website Publishing\n14. SEO Basics\n15. Website Maintenance\n16. Live Website Project\n17. Portfolio Development\n18. Interview Preparation",
    "careerImpact": "• Launch a career as a Frontend Developer or Web Designer\n• Build and maintain websites for businesses and corporate clients\n• Unlimited opportunities for high-paying freelance and remote work"
  },
  {
    "name": "Certificate in Digital Marketing",
    "shortName": "Digital Marketing",
    "duration": "3 months",
    "bannerImage": "/banners/course_coreldraw.png",
    "curriculum": "1. Introduction to Digital Marketing\n2. Search Engine Optimization (SEO)\n3. Search Engine Marketing (SEM)\n4. Social Media Marketing (SMM)\n5. Facebook Marketing\n6. Instagram Marketing\n7. YouTube Marketing\n8. WhatsApp Marketing\n9. Email Marketing\n10. Content Marketing\n11. Google Ads\n12. Google Analytics\n13. Canva for Marketing\n14. E-commerce Marketing\n15. AI Tools for Marketing (ChatGPT, Gemini, Canva AI)\n16. Lead Generation\n17. Freelancing & Client Handling\n18. Live Projects & Campaigns\n19. Interview Preparation",
    "careerImpact": "• Massive demand in advertising agencies, e-commerce, and corporate marketing teams\n• Work as an SEO Specialist, Social Media Manager, or Performance Marketer\n• Start your own marketing agency or grow your existing business"
  },
  {
    "name": "Certificate in Artificial Intelligence",
    "shortName": "AI",
    "duration": "3 months",
    "bannerImage": "/banners/course_java.png",
    "curriculum": "1. Introduction to AI\n2. ChatGPT\n3. Google Gemini\n4. Microsoft Copilot\n5. Canva AI\n6. AI Image Generation\n7. AI Presentation Tools\n8. AI Video Tools\n9. AI for Office Work\n10. AI for Content Creation\n11. Prompt Engineering\n12. AI Ethics & Best Practices",
    "careerImpact": "• Stay ahead of the curve in the AI revolution\n• Work as an AI Prompt Engineer, AI Consultant, or Automation Specialist\n• Boost productivity and innovation in almost any modern industry"
  }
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
        description: 'Learn ' + c.name + ' in ' + c.duration + ' with expert guidance at Mahakali Education and Charitable Trust.',
        curriculum: c.curriculum,
        careerImpact: c.careerImpact,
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
