import fs from 'fs';
import path from 'path';

const filesToScan = [
  'Assets/Step5/app/page.tsx',
  'Assets/Step5/app/globals.css',
  'Assets/Step5/components/ui/button.tsx',
];

const workspaceRoot = process.cwd();
let totalViolations = 0;

console.log('=== SAILORLABS DESIGN TOKEN AUDIT & VERIFICATION ===\n');

for (const relPath of filesToScan) {
  const fullPath = path.join(workspaceRoot, relPath);
  if (!fs.existsSync(fullPath)) {
    console.warn(`File not found: ${relPath}`);
    continue;
  }

  const content = fs.readFileSync(fullPath, 'utf-8');
  const lines = content.split('\n');
  const fileViolations = [];

  lines.forEach((line, index) => {
    const lineNum = index + 1;
    
    // Ignore pure CSS @theme or comments if any, but in component templates / globals:
    // Check for ad-hoc bracket font sizes: text-[...px] or text-[...rem]
    const bracketFontSizeMatch = line.match(/text-\[\s*\d+(?:\.\d+)?(?:px|rem)\s*\]/g);
    if (bracketFontSizeMatch) {
      fileViolations.push({
        lineNum,
        type: 'Arbitrary bracket font size',
        match: bracketFontSizeMatch.join(', '),
        lineContent: line.trim()
      });
    }

    // Check for raw hex colors in TSX/JSX (exclude CSS comment blocks if tokens.css is scanned)
    // In TSX or CSS outside comments:
    const hexMatches = line.match(/#(?:[0-9a-fA-F]{3}){1,2}\b/g);
    if (hexMatches) {
      fileViolations.push({
        lineNum,
        type: 'Hardcoded ad-hoc hex color',
        match: hexMatches.join(', '),
        lineContent: line.trim()
      });
    }

    // Check for ad-hoc raw rgba strings in TSX markup
    if (relPath.endsWith('.tsx')) {
      const rgbaMatch = line.match(/rgba\([^)]+\)/g);
      if (rgbaMatch) {
        fileViolations.push({
          lineNum,
          type: 'Hardcoded ad-hoc rgba string in TSX',
          match: rgbaMatch.join(', '),
          lineContent: line.trim()
        });
      }

      // Check for arbitrary shadow bracket with rgba/hex
      const bracketShadowMatch = line.match(/shadow-\[[^\]]+(?:rgba|#[0-9a-fA-F]{3,6})[^\]]*\]/g);
      if (bracketShadowMatch) {
        fileViolations.push({
          lineNum,
          type: 'Arbitrary bracket shadow/glow',
          match: bracketShadowMatch.join(', '),
          lineContent: line.trim()
        });
      }
    }
  });

  if (fileViolations.length === 0) {
    console.log(`✅ [PASS] ${relPath} — 0 violations found.`);
  } else {
    console.log(`❌ [FAIL] ${relPath} — ${fileViolations.length} violation(s) found:`);
    fileViolations.forEach(v => {
      console.log(`   Line ${v.lineNum} [${v.type}]: ${v.match}`);
      console.log(`   Snippet: ${v.lineContent}`);
    });
    totalViolations += fileViolations.length;
  }
}

console.log('\n----------------------------------------------------');
if (totalViolations === 0) {
  console.log('🎉 AUDIT PASSED: ZERO hardcoded ad-hoc colors or arbitrary font sizes detected in downstream component templates.');
  process.exit(0);
} else {
  console.error(`💥 AUDIT FAILED: ${totalViolations} violations must be resolved.`);
  process.exit(1);
}
