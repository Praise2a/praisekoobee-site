// Deterministic RGB PNG for native formats, without external image libraries or browser dependencies.
const enc=new TextEncoder()
const C=Array.from({length:256},(_,i)=>{let n=i;for(let j=0;j<8;j++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n>>>0})
const crc=a=>{let n=0xffffffff;for(const b of a)n=C[(n^b)&255]^(n>>>8);return (n^0xffffffff)>>>0}
function concat(...a){const b=new Uint8Array(a.reduce((n,x)=>n+x.length,0));let p=0;for(const x of a){b.set(x,p);p+=x.length}return b}
const be=n=>new Uint8Array([n>>>24,n>>>16&255,n>>>8&255,n&255])
const chunk=(name,data)=>{const contents=concat(enc.encode(name),data);return concat(be(data.length),contents,be(crc(contents)))}
function deflate(data){
 const blocks=[new Uint8Array([0x78,0x01])];let a=1,b=0
 for(let off=0;off<data.length;off+=65535){const n=Math.min(65535,data.length-off),block=data.slice(off,off+n);blocks.push(new Uint8Array([off+n===data.length?1:0,n&255,n>>>8,(~n)&255,((~n)>>>8)&255]),block);for(const x of block){a=(a+x)%65521;b=(b+a)%65521}}
 blocks.push(be((b<<16)|a));return concat(...blocks)
}
export function seriesInfo(report){
 const series=(report.series||[]).filter(r=>Array.isArray(r)&&Number.isFinite(r[1]));if(!series.length)return null
 let min=0,max=0;for(const r of series){min=Math.min(min,r[1]);max=Math.max(max,r[1])}if(min===max)max=min+1
 const fmt=x=>Number(x.toPrecision(5))
 return {series,min,max,label:report.seriesLabel||'Good production (tonnes)',caption:(report.seriesLabel||'Good production (tonnes)')+' | '+series[0][0]+' to '+series.at(-1)[0]+' | Axis: '+fmt(min)+' to '+fmt(max)+' | '+series.length+' recorded points'}
}
export function chartPNG(report){
 const info=seriesInfo(report);if(!info)return null
 const W=640,H=250,raw=new Uint8Array(H*(W*3+1))
 for(let y=0;y<H;y++)raw.fill(255,y*(W*3+1)+1,(y+1)*(W*3+1))
 function pixel(x,y,c){if(x<0||x>=W||y<0||y>=H)return;const j=y*(W*3+1)+1+x*3;raw.set(c,j)}
 function line(x0,y0,x1,y1,c,thick=1){
  x0=Math.round(x0);y0=Math.round(y0);x1=Math.round(x1);y1=Math.round(y1);let dx=Math.abs(x1-x0),dy=-Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1,e=dx+dy
  for(;;){for(let x=0;x<thick;x++)for(let y=0;y<thick;y++)pixel(x0+x,y0+y,c);if(x0===x1&&y0===y1)break;let v=2*e;if(v>=dy){e+=dy;x0+=sx}if(v<=dx){e+=dx;y0+=sy}}
 }
 const glyphs={'0':'111101101101111','1':'010110010010111','2':'111001111100111','3':'111001111001111','4':'101101111001001','5':'111100111001111','6':'111100111101111','7':'111001001001001','8':'111101111101111','9':'111101111001111','.':'000000000000010','-':'000000111000000',':':'000010000010000','+':'000010111010000','e':'000111110100111',' ':'000000000000000'}
 const label=(t,xx,yy,align='left')=>{t=String(t);if(align==='right')xx-=t.length*8;for(let i=0;i<t.length;i++){const g=glyphs[t[i]]||glyphs[' '];for(let r=0;r<5;r++)for(let c=0;c<3;c++)if(g[r*3+c]==='1')for(let j=0;j<2;j++)for(let k=0;k<2;k++)pixel(xx+i*8+c*2+j,yy+r*2+k,[50,76,86])}}
 const x=i=>88+520*i/Math.max(1,info.series.length-1),y=v=>218-192*(v-info.min)/(info.max-info.min)
 for(let i=0;i<=4;i++){const v=info.min+(info.max-info.min)*i/4,yy=y(v);line(88,yy,608,yy,[215,227,232]);label(Number(v.toPrecision(4)),80,Math.round(yy)-5,'right')}
 line(88,26,88,218,[50,76,86],2);line(88,218,608,218,[50,76,86],2)
 const time=t=>/^[0-9 :.-]+$/.test(String(t))?String(t):null;label(time(info.series[0][0])||'1',88,230);label(time(info.series.at(-1)[0])||String(info.series.length),608,230,'right')
 const color=[0,113,107]
 if(info.series.length===1){line(88,y(info.series[0][1]),95,y(info.series[0][1]),color,4)}
 else for(let i=1;i<info.series.length;i++)line(x(i-1),y(info.series[i-1][1]),x(i),y(info.series[i][1]),color,2)
 return concat(new Uint8Array([137,80,78,71,13,10,26,10]),chunk('IHDR',concat(be(W),be(H),new Uint8Array([8,2,0,0,0]))),chunk('IDAT',deflate(raw)),chunk('IEND',new Uint8Array()))
}
