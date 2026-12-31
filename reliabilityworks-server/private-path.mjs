// Prevent classroom databases/backups from ever resolving under served static
// files, including an existing symlink or a not-yet-created descendant.
import path from 'node:path'
import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
export const STATIC_ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../praisekoobee-github-pages')
function resolveCandidate(p){
 let current=path.resolve(p),rest=[]
 while(!fs.existsSync(current)){
  if(fs.lstatSync(current,{throwIfNoEntry:false})?.isSymbolicLink())throw Error('Private classroom path contains an unresolved symbolic link.')
  const parent=path.dirname(current);if(parent===current)throw Error('Private classroom path has no accessible parent.')
  rest.unshift(path.basename(current));current=parent
 }
 return path.resolve(fs.realpathSync(current),...rest)
}
function inside(base,p){const rel=path.relative(base,p);return rel===''||(!rel.startsWith('..'+path.sep)&&rel!=='..'&&!path.isAbsolute(rel))}
export function privatePath(p){
 const lexical=path.resolve(p),actual=resolveCandidate(lexical),rootReal=resolveCandidate(STATIC_ROOT)
 if(inside(STATIC_ROOT,lexical)||inside(rootReal,actual))throw Error('Classroom database, directory and backups must remain outside the public static site.')
 return lexical
}
