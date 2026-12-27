import assert from 'node:assert/strict'
import {spatial} from '../yard-audio.js'
const right=[1,0,0],listener=[0,2,0],near=spatial(listener,right,[5,2,0]),far=spatial(listener,right,[50,2,0]),left=spatial(listener,right,[-5,2,0])
assert(near.gain>far.gain);assert(near.pan>0);assert(left.pan<0);assert.equal(spatial(listener,right,null).gain,0)
console.log('PASS: positional attenuation and left/right panning')
