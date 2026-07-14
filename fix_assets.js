const fs = require('fs');
const path = require('path');

function replaceAssetsInDir(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      replaceAssetsInDir(fullPath);
    } else if (fullPath.endsWith('.tsx') || fullPath.endsWith('.ts')) {
      let content = fs.readFileSync(fullPath, 'utf8');
      const newContent = content.replace(/['"]@assets\/([^'"]+)['"]/g, "'/$1'");
      if (content !== newContent) {
        fs.writeFileSync(fullPath, newContent);
        console.log('Replaced @assets in', fullPath);
      }
    }
  }
}

replaceAssetsInDir(path.join(__dirname, 'src'));
