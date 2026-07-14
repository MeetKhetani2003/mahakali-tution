const fs = require('fs');
const path = require('path');

function fixImageImports(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      fixImageImports(fullPath);
    } else if (fullPath.endsWith('.tsx') || fullPath.endsWith('.ts')) {
      let content = fs.readFileSync(fullPath, 'utf8');
      const newContent = content.replace(/import\s+(\w+)\s+from\s+['"](\/[^'"]+\.(png|jpg|jpeg|svg))['"]/g, "const $1 = '$2';");
      if (content !== newContent) {
        fs.writeFileSync(fullPath, newContent);
        console.log('Fixed image import in', fullPath);
      }
    }
  }
}

fixImageImports(path.join(__dirname, 'src'));
