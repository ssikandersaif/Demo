import ts from 'typescript';
import fs from 'node:fs';
import path from 'node:path';
const languages = ['hi','ml','ta','te','kn','bn','mr','gu','pa','as','brx','doi','ks','kok','mai','mni','ne','or','sa','sat','sd','ur'];
const catalogs = Object.fromEntries(languages.map(code => [code, {}]));
function walk(dir) { return fs.readdirSync(dir, { withFileTypes:true }).flatMap(e => e.isDirectory() ? walk(path.join(dir,e.name)) : /\.tsx?$/.test(e.name) ? [path.join(dir,e.name)] : []); }
for (const file of walk('src')) {
 const source = ts.createSourceFile(file, fs.readFileSync(file,'utf8'), ts.ScriptTarget.Latest, true);
 function visit(node) {
   if (ts.isObjectLiteralExpression(node)) {
     const entries = Object.fromEntries(node.properties.filter(ts.isPropertyAssignment).filter(p => ts.isStringLiteralLike(p.initializer)).map(p => [p.name.getText(source),p.initializer.text]));
     if (entries.en) for (const language of languages) if (entries[language] && !/\?{3}/.test(entries[language])) catalogs[language][entries.en]=entries[language];
   }
   ts.forEachChild(node,visit);
 }
 visit(source);
}
for (const language of languages) {
 const file=`src/locales/${language}.json`;
 const existing=fs.existsSync(file) ? JSON.parse(fs.readFileSync(file,'utf8')) : {};
 fs.writeFileSync(file,JSON.stringify({...catalogs[language],...existing},null,2));
 console.log(`${language}: ${Object.keys(catalogs[language]).length} existing translations`);
}
