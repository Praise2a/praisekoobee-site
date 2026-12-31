import assert from 'node:assert/strict';
import fs from 'node:fs';
import {ROLES,PROBLEMS,CATEGORIES,LEVELS,TYPES,readFilters,defaultFilters,filterURL,buildIndex,select,hasFilters} from '../../praisekoobee-github-pages/simulators/discovery-model.mjs';
const {entries}=JSON.parse(fs.readFileSync(new URL('../../praisekoobee-github-pages/simulators/catalog.json',import.meta.url),'utf8'));
const index=buildIndex(entries);
assert.deepEqual([...new Set(entries.flatMap(e=>e.audience||[]))].sort(),[...ROLES].sort());
const ids=s=>select(index,{...defaultFilters(),...s}).map(x=>x.entry.id);
for(const role of ROLES)assert.deepEqual(ids({role}),entries.filter(e=>e.audience.includes(role)).map(e=>e.id));
for(const [problem,categories] of Object.entries(PROBLEMS)){
 assert(categories.every(c=>CATEGORIES.includes(c)));
 assert.deepEqual(ids({problem}),entries.filter(e=>e.categories.some(c=>categories.includes(c))).map(e=>e.id));
}
for(const role of ROLES)for(const problem of Object.keys(PROBLEMS)){
 const selected=entries.filter(e=>e.audience.includes(role)&&e.categories.some(c=>PROBLEMS[problem].includes(c))).map(e=>e.id);
 assert.deepEqual(ids({role,problem}),selected);
}
const state={...defaultFilters(),q:'OEE',role:'Operations managers',problem:'Reduce equipment downtime',view:'favorites'};
const url=filterURL('https://praisekoobee.com/simulators/?theme=light#plant-manager',state);
assert.deepEqual(readFilters(url),state);
assert.equal(url.hash,'#plant-manager');
assert.equal(url.searchParams.get('theme'),'light');
assert.deepEqual(readFilters('https://praisekoobee.com/simulators/?role=bogus&problem=bad'),defaultFilters());
assert.equal(hasFilters({...defaultFilters(),view:'browse'}),false);
assert.equal(hasFilters({...defaultFilters(),view:'browse',role:'Quality engineers'}),true);
console.log(ROLES.length+' exact catalog audience values, '+Object.keys(PROBLEMS).length+' business-problem category mappings, '+ROLES.length*Object.keys(PROBLEMS).length+' combinations, URL roundtrip and sanitize, category-first flag all passed.');
