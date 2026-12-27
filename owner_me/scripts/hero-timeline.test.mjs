import test from 'node:test';
import assert from 'node:assert/strict';
import {sceneFrame,FRAME_COUNT,sectionProgress,ENTER_END,PAN_END,EXIT_END,settleScrollProgress,MAX_SCROLL_PROGRESS_PER_SECOND} from '../src/lib/heroTimeline.ts';
test('entry, center tracking, dusk crossfade, exit and only then fade',()=>{
 for(const W of [390,768,1366,1920,2560,3440]){
  const C=W*.16;
  const first=sceneFrame(0,W,C);assert.ok(first.x+C<0);assert.equal(first.pan,0);assert.equal(first.duskMix,0);
  const a=sceneFrame(.32,W,C),b=sceneFrame(.56,W,C);assert.equal(a.phase,'pan');assert.equal(a.x,b.x);assert.ok(b.pan>a.pan);assert.ok(b.duskMix>a.duskMix);assert.equal(a.alpha,1);
  const c=sceneFrame(.78,W,C),d=sceneFrame(.90,W,C);assert.equal(c.pan,W*.5);assert.equal(d.pan,W*.5);assert.equal(c.duskMix,1);assert.ok(d.x>c.x);assert.equal(d.alpha,1);
  const e=sceneFrame(.98,W,C);assert.ok(e.x>=W);assert.ok(e.alpha<1);assert.equal(e.pan,W*.5);
  const last=sceneFrame(1,W,C);assert.equal(last.frame,FRAME_COUNT-1);assert.equal(last.alpha,0);
 }
});
test('deterministic pause and reverse scrolling',()=>{
 const snapshot=sceneFrame(.51,1920,260);assert.deepEqual(sceneFrame(.51,1920,260),snapshot);
 assert.ok(sceneFrame(.4,1920,260).pan<snapshot.pan);
 assert.equal(FRAME_COUNT,720);
});

test('layout anchors drive animation end and scene departure at every resolution',()=>{
 for(const [height,stage] of [[1600,384],[1800,139],[2100,540]]){
  const exit=height-stage;
  assert.equal(sectionProgress(0,height,stage),0);
  assert.equal(sectionProgress(exit,height,stage),EXIT_END);
  assert.equal(sceneFrame(sectionProgress(exit,height,stage),1366,240).x,1368);
  assert.equal(sceneFrame(sectionProgress(exit,height,stage),1366,240).alpha,1);
  assert.equal(sectionProgress(height,height,stage),1);
  assert.equal(sceneFrame(sectionProgress(height,height,stage),1366,240).alpha,0);
 }
});

test('walking uses one coherent pose with continuous tiny vertical motion',()=>{
 for (const W of [390,1366,2560]) {
  const C=W*.16;
  const sample=(k)=>sceneFrame(ENTER_END+(PAN_END-ENTER_END)*k,W,C);
  const points=[sample(.05),sample(.28),sample(.35),sample(.44),sample(.56),sample(.63),sample(.8),sample(.98)];
  assert.ok(points.every(s=>s.gesture==='walk'&&s.phase==='pan'&&s.alpha===1&&s.x===points[0].x));
  assert.ok(points.every((s,i)=>i===0||s.pan>points[i-1].pan));
  assert.deepEqual(sample(.44),points[3]);
 }
 const samples=Array.from({length:FRAME_COUNT},(_,n)=>sceneFrame(n/(FRAME_COUNT-1),1366,240));
 assert.deepEqual([...new Set(samples.map(s=>s.pose))].sort(),[0]);
 assert.ok(samples.every(s=>s.gesture==='walk'&&Math.abs(s.bob)<=.8));
 assert.ok(samples.some(s=>s.bob>.2)&&samples.some(s=>s.bob<-.2));
});

test('wheel-size scroll changes settle gradually with a finite stop and exact reverse target',()=>{
 let value=.35;
 const target=.43;
 for(let i=0;i<60;i++) {
  const next=settleScrollProgress(value,target,1000/60);
  assert.ok(next>=value && next<=target);
  assert.ok(next-value<=MAX_SCROLL_PROGRESS_PER_SECOND/60+1/(FRAME_COUNT-1));
  if(i===0)assert.ok(next<target);
  value=next;
 }
 assert.equal(value,target);
 assert.equal(settleScrollProgress(value,target,1000),target);
 for(let i=0;i<60;i++) value=settleScrollProgress(value,.35,1000/60);
 assert.equal(value,.35);
});
