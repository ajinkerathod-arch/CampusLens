import {readFile,writeFile} from "node:fs/promises";
const files={HTML:'public/index.html',CSS:'public/styles.css',CLIENT:'public/app.js',MANIFEST:'public/manifest.webmanifest',SW:'public/sw.js',ICON:'public/icon.svg'};
const src=await Promise.all(Object.entries(files).map(async ([k,v])=>'const '+k+' = '+JSON.stringify(await readFile(v,'utf8'))+';'));
await writeFile('dist/server/index.js',src.join('\n')+'\n'+await readFile('worker/index.js','utf8'));
