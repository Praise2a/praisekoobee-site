const { chromium } = require("playwright");
const U=(process.argv[2]||"http://localhost:8765")+"/lean-games/takt-time-challenge/index.html"; // usage: node tests/e2e.js [baseUrl]
let fails=0;const ck=(n,ok)=>{console.log((ok?"PASS ":"FAIL ")+n);if(!ok)fails++;};
(async()=>{const b=await chromium.launch({args:["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist"]});
const errs=[];
async function open(w,h,q){const p=await b.newPage({viewport:{width:w,height:h}});p.on("console",m=>{if(m.type()==="error")errs.push(m.text())});p.on("pageerror",x=>errs.push("PAGEERR "+x.message));await p.goto(U+(q||""),{waitUntil:"load"});await p.waitForTimeout(1800);return p;}
let p=await open(1500,900);
const say=()=>p.evaluate(()=>document.querySelector("#hk-say-h").textContent);
ck("starts on level 1",(await say())==="Set the pace");
await p.click("text=2 minutes");ck("2 min gives 'Too fast'",(await say())==="Too fast");
await p.click("text=4 minutes");ck("4 min gives 'Too slow'",(await say())==="Too slow");
await p.click("text=3 minutes");ck("3 min right",(await say())==="Right: 3 minutes");
await p.click("text=Next level: send every door out");ck("level 2 loaded",(await say())==="Send every door out");
ck("run button present",await p.locator("text=Run the shift").count()===1);
// lose first
await p.click("#hk-say-a >> text=Run the shift");await p.evaluate(()=>{if(TTGame.G.speed<2)document.querySelector("#hk-say-a button").click()});
await p.waitForFunction(()=>document.querySelector("#hk-say-h").textContent.endsWith("set aside"),null,{timeout:240000});
ck("baseline L2 loses (30 of 30 doors set aside)",(await say())==="30 of 30 doors set aside");
ck("miss counter 30",(await p.textContent("#hk-n-missed")).trim()==="30");
await p.click("#hk-say-a >> text=Try again");
// solve: [2,3,2,2] -> [2,2,2,3]: op2 gives last (Bend) to op3? pass(1,1) -> [2,2,3,2]; pass(2,1) -> [2,2,2,3]
await p.locator('[data-pass="1:1"]').click();await p.locator('[data-pass="2:1"]').click();
ck("counts now 2,2,2,3",(await p.evaluate(()=>TTGame.G.counts.join()))==="2,2,2,3");
await p.click("#hk-say-a >> text=Run the shift");await p.evaluate(()=>{if(TTGame.G.speed<2)document.querySelector("#hk-say-a button").click()});
await p.waitForFunction(()=>document.querySelector("#hk-say-h").textContent.startsWith("All"),null,{timeout:240000});
ck("L2 win: All 30 orders caught",(await say())==="All 30 doors finished and shipped");
ck("caught counter 30",(await p.textContent("#hk-n-caught")).trim()==="30");
await p.click("text=Next level: orders go up");ck("level 3 loaded, takt 2.5",(await p.textContent("#hk-n-takt")).trim()==="2.5 min");
await p.click("#hk-say-a >> text=Run the shift");await p.evaluate(()=>{if(TTGame.G.speed<2)document.querySelector("#hk-say-a button").click()});
await p.waitForFunction(()=>document.querySelector("#hk-say-h").textContent.endsWith("set aside"),null,{timeout:240000});
ck("L3 start state loses",(await say()).endsWith("set aside"));
await p.click("#hk-say-a >> text=Try again");
await p.locator('[data-pass="2:-1"]').click().catch(()=>{});
const c=await p.evaluate(()=>TTGame.G.counts.join());console.log("counts after pass",c);
// reach [2,2,2,3] from [3,2,2,2]: pass op0 last->op1, op1 last->op2, op2 last->op3
await p.evaluate(()=>{TTGame.setLevel(3);});
for (const a of ["0:1","1:1","2:1"]) await p.locator(`[data-pass="${a}"]`).click();
ck("L3 counts 2,2,2,3",(await p.evaluate(()=>TTGame.G.counts.join()))==="2,2,2,3");
await p.click("#hk-say-a >> text=Run the shift");await p.evaluate(()=>{if(TTGame.G.speed<2)document.querySelector("#hk-say-a button").click()});
await p.waitForFunction(()=>document.querySelector("#hk-say-h").textContent.startsWith("All"),null,{timeout:240000});
ck("L3 win",(await say())==="All 36 doors finished and shipped");
await p.waitForTimeout(1500);
ck("finish dialog opens",await p.evaluate(()=>document.querySelector("#hk-doned").open));
ck("progress saved",await p.evaluate(()=>JSON.stringify(JSON.parse(localStorage.getItem("hk-progress-v1")).done)==='{"1":true,"2":true,"3":true}'));
await p.screenshot({path:"/tmp/shots/hk-done-dark.png"});await p.keyboard.press("Escape");
ck("no console errors",errs.length===0);if(errs.length)console.log(errs.join("\n"));
console.log("FAILS",fails);await b.close();})();
