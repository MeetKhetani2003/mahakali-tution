const fs = require('fs');

function wrapWithSuspense(filePath, componentName, formName) {
  let content = fs.readFileSync(filePath, 'utf8');
  content = content.replace('export default function ' + componentName + '() {', 'function ' + formName + '() {');
  
  if (!content.includes('Suspense')) {
    content = content.replace('import React', 'import React, { Suspense }');
  }

  content += \n\nexport default function \() {\n  return (\n    <Suspense fallback={<div className=\\"p-20 text-center\\">Loading...</div>}>\n      <\ />\n    </Suspense>\n  );\n}\n;
  fs.writeFileSync(filePath, content);
}

wrapWithSuspense('src/app/(public)/admission/page.tsx', 'Admission', 'AdmissionForm');
wrapWithSuspense('src/app/(public)/login/page.tsx', 'Login', 'LoginForm');
