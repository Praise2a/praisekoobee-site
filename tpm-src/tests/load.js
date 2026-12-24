const fs=require('fs'),path=require('path'),R=path.join(__dirname,'..');
global.window=undefined;
module.exports=function(files){files.forEach(f=>{const p=fs.existsSync(path.join(R,'src',f))?path.join(R,'src',f):path.join(R,'engine',f);(0,eval)(fs.readFileSync(p,'utf8')+'\n//# sourceURL='+f);});return globalThis.JD;};
