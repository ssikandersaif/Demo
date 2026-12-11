// Recover existing translations from the baseline without changing working source files.
import { execFileSync } from 'node:child_process';
import ts from 'typescript';
import fs from 'node:fs';
const languages=['hi','ml','ta','te','kn','bn','mr','gu','pa'];
const catalogs=Object.fromEntries(languages.map(language=>[language,JSON.parse(fs.readFileSync(`src/locales/${language}.json`,'utf8'))]));
for(const file of execFileSync('git',['ls-files','src'],{encoding:'utf8'}).trim().split('\n').filter(file=>file.endsWith('.tsx'))){
 const source=ts.createSourceFile(file,execFileSync('git',['show',`HEAD:${file}`],{encoding:'utf8'}),ts.ScriptTarget.Latest,true);
 function visit(node){
  if(ts.isObjectLiteralExpression(node)){
   const values=Object.fromEntries(node.properties.filter(ts.isPropertyAssignment).filter(p=>ts.isStringLiteralLike(p.initializer)).map(p=>[p.name.getText(source),p.initializer.text]));
   if(values.en)for(const language of languages)if(values[language]&&!catalogs[language][values.en])catalogs[language][values.en]=values[language];
  }
  ts.forEachChild(node,visit);
 }
 visit(source);
}
for(const language of languages)fs.writeFileSync(`src/locales/${language}.json`,JSON.stringify(catalogs[language],null,2));
