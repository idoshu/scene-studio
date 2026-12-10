// Usage: node tools/pack.mjs path/to/manifest.json path/to/output.scene.json
import {readFile,writeFile} from 'node:fs/promises';
import {resolve,dirname,extname} from 'node:path';
import {validate} from '../package.mjs';
const [input,output]=process.argv.slice(2);if(!input||!output)throw new Error('Usage: node tools/pack.mjs manifest.json output.scene.json');
const p=JSON.parse(await readFile(input,'utf8'));
const types={'.mp4':'video/mp4','.webm':'video/webm','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp'};
for(const m of [...(p.media||[]),...(p.references||[])]){if(/^(https:\/\/|data:)/.test(m.src))continue;const mime=types[extname(m.src).toLowerCase()];if(!mime)throw new Error('Unsupported media: '+m.src);m.src=`data:${mime};base64,${(await readFile(resolve(dirname(input),m.src))).toString('base64')}`;}
validate(p);await writeFile(output,JSON.stringify(p));console.log('Wrote portable package: '+output);
