const fs = require('fs');
const path = require('path');

const srcPages = path.join(__dirname, 'Asset-Manager/artifacts/mahakali-academy/src/pages');
const destApp = path.join(__dirname, 'src/app');

const routeMap = {
  'public/Home.tsx': 'page.tsx',
  'public/About.tsx': 'about/page.tsx',
  'public/Admission.tsx': 'admission/page.tsx',
  'public/Blog.tsx': 'blog/page.tsx',
  'public/BlogPost.tsx': 'blog/[id]/page.tsx',
  'public/Contact.tsx': 'contact/page.tsx',
  'public/CourseDetails.tsx': 'courses/[id]/page.tsx',
  'public/Courses.tsx': 'courses/page.tsx',
  'public/Gallery.tsx': 'gallery/page.tsx',
  'public/Placements.tsx': 'placements/page.tsx',
  'public/Verify.tsx': 'verify/page.tsx',
  'auth/ForgotPassword.tsx': 'forgot-password/page.tsx',
  'auth/Login.tsx': 'login/page.tsx',
};

// Add dashboard routes
const roles = ['admin', 'student', 'teacher'];
roles.forEach(role => {
  const roleDir = path.join(srcPages, role);
  if (fs.existsSync(roleDir)) {
    const files = fs.readdirSync(roleDir);
    files.forEach(file => {
      if (file.endsWith('.tsx')) {
        const routeName = file.replace('.tsx', '').toLowerCase();
        routeMap[`${role}/${file}`] = `${role}/${routeName}/page.tsx`;
      }
    });
  }
});

function ensureDir(filePath) {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function processContent(content) {
  // Replace wouter Link
  content = content.replace(/import\s+{([^}]*?)}\s+from\s+['"]wouter['"]/g, (match, imports) => {
    let newImports = [];
    let navImports = [];
    if (imports.includes('Link')) newImports.push('Link');
    if (imports.includes('useLocation')) navImports.push('usePathname', 'useRouter');
    if (imports.includes('useRoute')) navImports.push('useParams');
    
    let res = '';
    if (newImports.length) {
      res += `import Link from 'next/link';\n`;
    }
    if (navImports.length) {
      res += `import { ${navImports.join(', ')} } from 'next/navigation';\n`;
    }
    return res || match;
  });

  // Replace <Link to="..."> with <Link href="...">
  content = content.replace(/<Link([^>]*?)to=/g, '<Link$1href=');
  
  // Replace useLocation hook usage if simple
  // const [location, setLocation] = useLocation(); -> const router = useRouter(); const location = usePathname();
  if (content.includes('useLocation()')) {
    content = content.replace(/const\s+\[([^,]+),\s*([^\]]+)\]\s*=\s*useLocation\(\);/g, 'const router = useRouter();\n  const $1 = usePathname();\n  const $2 = (path: string) => router.push(path);');
  }

  // Replace useRoute hook usage
  // const [match, params] = useRoute("/blog/:id"); -> const params = useParams(); const match = true;
  if (content.includes('useRoute(')) {
    content = content.replace(/const\s+\[([^,]+),\s*([^\]]+)\]\s*=\s*useRoute\([^)]+\);/g, 'const $2 = useParams() as any;\n  const $1 = true;');
  }

  // Replace @workspace/api-client-react with a mock alias
  content = content.replace(/@workspace\/api-client-react/g, '@/lib/api-mock');

  // App Router components should ideally be client components if they use hooks
  if (content.includes('use') && !content.includes('use client')) {
    content = '"use client";\n\n' + content;
  }

  return content;
}

Object.entries(routeMap).forEach(([srcKey, destKey]) => {
  const srcPath = path.join(srcPages, srcKey);
  const destPath = path.join(destApp, destKey);
  
  if (fs.existsSync(srcPath)) {
    ensureDir(destPath);
    let content = fs.readFileSync(srcPath, 'utf8');
    content = processContent(content);
    fs.writeFileSync(destPath, content);
    console.log(`Migrated ${srcKey} -> ${destKey}`);
  } else {
    console.warn(`Source not found: ${srcKey}`);
  }
});

// Process components and contexts to replace wouter and api-client
const dirsToProcess = ['components', 'contexts', 'hooks', 'lib'];
dirsToProcess.forEach(dirName => {
  const dirPath = path.join(__dirname, 'src', dirName);
  if (fs.existsSync(dirPath)) {
    const processDir = (currentPath) => {
      const files = fs.readdirSync(currentPath);
      files.forEach(file => {
        const fullPath = path.join(currentPath, file);
        if (fs.statSync(fullPath).isDirectory()) {
          processDir(fullPath);
        } else if (fullPath.endsWith('.ts') || fullPath.endsWith('.tsx')) {
          let content = fs.readFileSync(fullPath, 'utf8');
          let newContent = processContent(content);
          if (content !== newContent) {
            fs.writeFileSync(fullPath, newContent);
            console.log(`Processed ${fullPath}`);
          }
        }
      });
    };
    processDir(dirPath);
  }
});
