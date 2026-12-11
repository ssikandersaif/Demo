import fs from 'node:fs';
const english = Object.keys(JSON.parse(fs.readFileSync('src/locales/en.json','utf8')));
const languages = ['en','hi','ml','ta','te','kn','bn','mr','gu','pa','as','brx','doi','ks','kok','mai','mni','ne','or','sa','sat','sd','ur'];
const ranges = { hi:[0x900,0x97f],ml:[0xd00,0xd7f],ta:[0xb80,0xbff],te:[0xc00,0xc7f],kn:[0xc80,0xcff],bn:[0x980,0x9ff],mr:[0x900,0x97f],gu:[0xa80,0xaff],pa:[0xa00,0xa7f],as:[0x980,0x9ff],brx:[0x900,0x97f],doi:[0x900,0x97f],kok:[0x900,0x97f],mai:[0x900,0x97f],ne:[0x900,0x97f],or:[0xb00,0xb7f],sa:[0x900,0x97f] };
const report = {};
for (const language of languages) {
 const catalog=JSON.parse(fs.readFileSync(`src/locales/${language}.json`,'utf8'));
 const missing=english.filter(key=>!catalog[key]);
 const mixedScript=Object.entries(catalog).filter(([,value])=>ranges[language] && [...value].some(char=> {const code=char.codePointAt(0);return (code>=0x900&&code<=0xd7f || code>=0x600&&code<=0x6ff) && !(code>=ranges[language][0]&&code<=ranges[language][1]) && code!==0x964 && code!==0x965;})).map(([key])=>key);
 report[language]={present:english.length-missing.length,total:english.length,missing,mixedScript,review:'Native-language review pending; presence is not proof of translation quality.'};
}
fs.writeFileSync('src/locales/coverage.json',JSON.stringify(report,null,2));
console.log(Object.entries(report).map(([language,value])=>`${language}: ${value.present}/${value.total}, ${value.mixedScript.length} script warnings`).join('\n'));
