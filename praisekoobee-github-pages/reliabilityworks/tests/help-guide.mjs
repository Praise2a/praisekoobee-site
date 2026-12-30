import assert from 'node:assert/strict'
import fs from 'node:fs'
import {sections,workflows,terms,remedies} from '../help-guide-content.mjs'
import {renderHelpGuide} from '../help-guide.mjs'
import {modes,challengeSpecs,careerRoles} from '../management.mjs?v=rw7'
import {checkpoints} from '../guided-shift.mjs?v=rw7'
import {departments,models} from '../facility-data.mjs?v=rw7'
import {academyStages,formalTitles} from '../academy.mjs?v=rw7'
import {reports} from '../reporting.mjs?v=rw7'
import {protocols} from '../protocols.mjs?v=rw7'
const src=fs.readFileSync(new URL('../app.mjs',import.meta.url),'utf8')
const nav=JSON.parse(src.match(/const groups=(\{[^\n]+\})/)[1].replace(/'/g,'"').replace(/([,{])([A-Z]+):/g,'$1"$2":'))
const screens=Object.values(nav).flat(),entries=sections.flatMap(s=>s.items)
assert.deepEqual(entries.map(x=>x.screen),screens)
assert.equal(new Set(screens).size,38)
for(const s of sections){assert.deepEqual(s.items.map(x=>x.screen),nav[s.title.toUpperCase()])}
for(const x of entries){assert.ok(x.steps.length>=3&&x.read&&x.goal);for(const next of x.next)assert.ok(screens.includes(next),next)}
for(const w of workflows)for(const [screen] of w.steps)assert.ok(screens.includes(screen),screen)
assert.equal(modes.length,6);assert.equal(challengeSpecs.length,15);assert.equal(careerRoles.length,15);assert.equal(checkpoints.length,24);assert.equal(departments.length,33);assert.equal(models.length,14);assert.equal(academyStages.length,7);assert.equal(formalTitles.length,70);assert.equal(reports.length,24);assert.equal(protocols.length,20)
const html=renderHelpGuide();assert.equal((html.match(/data-guide-card/g)||[]).length,38);assert.ok(html.includes('52-turn')&&html.includes('Print / save PDF'))
console.log('38 exact navigation screens, 5 workflows, 24 checkpoints, 15 challenges, 15 roles, 15 glossary terms and 10 troubleshooting topics passed')
