const fs = require('fs');
const path = require('path');

const appDir = path.join(__dirname, 'src', 'app');
const publicDir = path.join(appDir, '(public)');

if (!fs.existsSync(publicDir)) {
  fs.mkdirSync(publicDir);
}

const foldersToMove = [
  'about', 'admission', 'blog', 'contact', 'courses', 'gallery',
  'placements', 'verify', 'login', 'forgot-password', 'page.tsx',
  'register', 'verify-certificate'
];

foldersToMove.forEach(folder => {
  const srcPath = path.join(appDir, folder);
  const destPath = path.join(publicDir, folder);
  if (fs.existsSync(srcPath)) {
    fs.renameSync(srcPath, destPath);
    console.log(`Moved ${folder} to (public)`);
  }
});
