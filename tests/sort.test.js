import {test} from 'node:test';
import assert from 'node:assert/strict';
import {sortSteps} from '../docs/algorithms.js';
for(let version=1;version<=5;version++) test('version '+version,()=>{
  function verify(a){
    const expected=[...a].sort((x,y)=>x-y), original=[...a];
    let result; for(const f of sortSteps(a,version)) result=f.array;
    assert.deepEqual(result,expected); assert.deepEqual(a,original);
  }
  function exhaustive(a,n){if(!n){verify(a);return;}for(const v of [-1,0,1])exhaustive([...a,v],n-1);}
  for(let n=0;n<=7;n++) exhaustive([],n);
  let seed=42;
  function rng(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed;}
  for(let n=0;n<100;n++)verify(Array.from({length:n},()=>rng()%101-50));
});
