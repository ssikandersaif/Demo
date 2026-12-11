import ts from 'typescript';
import fs from 'node:fs';
import path from 'node:path';
function files(dir) { return fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => e.isDirectory() ? files(path.join(dir, e.name)) : e.name.endsWith('.tsx') ? [path.join(dir, e.name)] : []); }
for (const file of [...files('src/app'), ...files('src/components')]) {
  if (file.includes(`${path.sep}ui${path.sep}`) || file.endsWith('localized-text.tsx')) continue;
  let text = fs.readFileSync(file, 'utf8');
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const edits = [];
  let component = false;
  function visit(node) {
    if (ts.isJsxText(node)) {
      const value = node.text.replace(/\s+/g, ' ').trim();
      if (/[A-Za-z]{2}/.test(value) && !['Krishi Mitra', 'Kisan First-Alert'].includes(value)) {
        edits.push([node.pos, node.end, `<LocalizedText text={${JSON.stringify(value)}} />`]); component = true;
      }
    }
    if (ts.isJsxAttribute(node) && ['placeholder', 'title', 'aria-label', 'alt'].includes(node.name.getText(source)) && node.initializer && ts.isStringLiteral(node.initializer) && /[A-Za-z]{2}/.test(node.initializer.text) && /const\s*\{[^}]*\bt\b[^}]*\}\s*=\s*useLanguage/.test(text)) {
      edits.push([node.initializer.getStart(source), node.initializer.end, `{t({ en: ${JSON.stringify(node.initializer.text)} })}`]);
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
  for (const [start, end, value] of edits.sort((a,b) => b[0]-a[0])) text = text.slice(0,start)+value+text.slice(end);
  if (component && !text.includes('import { LocalizedText }')) {
    const importLine = '\nimport { LocalizedText } from "@/components/localized-text";\n';
    const directive = text.match(/^[\s\uFEFF]*["']use client["'];?/);
    text = directive ? text.slice(0,directive[0].length)+importLine+text.slice(directive[0].length) : importLine+text;
  }
  if (edits.length) fs.writeFileSync(file,text);
}
