import fs from 'node:fs/promises';
import path from 'node:path';
export async function mediaTool(name){
  const root=path.resolve('node_modules/@remotion');
  for(const dir of await fs.readdir(root)){
    if(!dir.startsWith('compositor-'))continue;
    const file=path.join(root,dir,name+(process.platform==='win32'?'.exe':''));
    try{await fs.access(file);return file;}catch{/* Try the next installed platform package. */}
  }
  return name;
}
