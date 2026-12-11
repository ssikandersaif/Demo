import ts from 'typescript';
import fs from 'node:fs';
import path from 'node:path';

const strings = new Set();
const templates = new Set();
function walk(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const file = path.join(directory, entry.name);
    return entry.isDirectory() ? walk(file) : /\.tsx?$/.test(file) ? [file] : [];
  });
}
for (const file of walk('src')) {
  if (file.includes('__tests__') || file.includes('locales')) continue;
  const source = ts.createSourceFile(file, fs.readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true);
  function visit(node) {
    if (ts.isPropertyAssignment(node) && node.name.getText(source) === 'en') {
      if (ts.isStringLiteralLike(node.initializer)) strings.add(node.initializer.text);
      if (ts.isTemplateExpression(node.initializer)) {
        let text = node.initializer.head.text;
        node.initializer.templateSpans.forEach((span, index) => { text += `{${index}}${span.literal.text}`; });
        strings.add(text); templates.add(text);
      }
    }
    if (ts.isJsxAttribute(node) && node.name.getText(source) === 'text' && node.initializer && ts.isJsxExpression(node.initializer) && node.initializer.expression && ts.isStringLiteralLike(node.initializer.expression)) strings.add(node.initializer.expression.text);
    if (file.endsWith('schemes.ts') && ts.isArrayLiteralExpression(node) && node.elements.every(ts.isStringLiteralLike)) node.elements.forEach(value => strings.add(value.text));
    // Local editorial data is app-owned; proper names, locations and live data stay intact.
    if (/lib[\\/]data\.ts$/.test(file) && ts.isPropertyAssignment(node) && ['question', 'answer', 'category', 'description'].includes(node.name.getText(source)) && ts.isStringLiteralLike(node.initializer)) strings.add(node.initializer.text);
    ts.forEachChild(node, visit);
  }
  visit(source);
}
fs.mkdirSync('src/locales', { recursive: true });
fs.writeFileSync('src/locales/en.json', JSON.stringify(Object.fromEntries([...strings].sort().map(s => [s, s])), null, 2));
fs.writeFileSync('src/locales/templates.json', JSON.stringify([...templates], null, 2));
console.log(`Extracted ${strings.size} UI strings and ${templates.size} templates.`);
