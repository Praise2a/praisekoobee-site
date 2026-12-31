// Authorized host administrator only: consistent SQLite backup while the live service runs.
import {DatabaseSync,backup} from 'node:sqlite'
import fs from 'node:fs'
import {privatePath} from './private-path.mjs'
if(process.argv.length!==4)throw Error('Usage: node backup.mjs PRIVATE_DB_FILE PRIVATE_NEW_BACKUP_FILE')
const [source,dest]=process.argv.slice(2).map(p=>privatePath(p))
if(!fs.existsSync(source)||fs.existsSync(dest)||source===dest)throw Error('Supply an existing database and new private backup destination.')
const db=new DatabaseSync(source,{readOnly:true})
try{await backup(db,dest);fs.chmodSync(dest,0o600);const copy=new DatabaseSync(dest,{readOnly:true});try{if(copy.prepare('PRAGMA integrity_check').get().integrity_check!=='ok')throw Error('Backup integrity check failed.')}finally{copy.close()}console.log('Consistent SQLite backup created and verified.')}finally{db.close()}
