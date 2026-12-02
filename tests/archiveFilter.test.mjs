import test from "node:test";
import assert from "node:assert/strict";
import { filterArchive, paginateArchive } from "../src/utils/archiveFilter.ts";
const entries = [{text:"Copilot code review AI",tags:["AI","Engineering"]},{text:"Building healthy habits",tags:["Life"]}];
test("filters case insensitive search and tags together",()=> {
  assert.deepEqual(filterArchive(entries,"COPILOT review","AI"),[entries[0]]);
  assert.deepEqual(filterArchive(entries,"copilot","Life"),[]);
  assert.deepEqual(filterArchive(entries,"",""),entries);
});
test("paginates and clamps invalid or empty pages",()=>{
  const many=Array.from({length:23},(_,i)=>i);
  assert.deepEqual(paginateArchive(many,2).items,many.slice(10,20));
  assert.equal(paginateArchive(many,999).page,3);
  assert.equal(paginateArchive([],NaN).page,1);
  assert.deepEqual(paginateArchive([],1).items,[]);
});
