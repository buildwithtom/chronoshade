import test from 'node:test';
import assert from 'node:assert/strict';
import {wrap,localMinute,lightAt,phaseAt} from '../src/light.mjs';

test('wraps both directions across midnight',()=>{
  assert.equal(wrap(1440),0);
  assert.equal(wrap(-1),1439);
  assert.equal(wrap(2883),3);
});
test('uses local clock rather than UTC',()=>{
  assert.equal(localMinute(new Date(2026,0,1,9,30,30)),570.5);
});
test('day is brighter than night',()=>{
  assert.ok(lightAt(720).strength>lightAt(0).strength);
  assert.ok(lightAt(0).night>lightAt(720).night);
  assert.equal(phaseAt(720),'The sun at its height');
});
test('all minutes produce finite geometry and valid colors',()=>{
  for(let m=0;m<1440;m++){
    const l=lightAt(m);
    for(const k of ['wall','floor','skyTop','skyBottom','light','right','ceiling','wallBottom','floorBottom']){
      assert.match(l[k],/^#[0-9a-f]{6}$/);
    }
    assert.ok(l.strength>=0 && l.strength<=1);
    assert.ok(l.night>=0 && l.night<=1);
    assert.ok(Number.isFinite(l.orbX)&&Number.isFinite(l.orbY));
    assert.equal(l.points.split(/[ ,]+/).length,8);
    assert.ok(l.points.split(/[ ,]+/).every(n=>Number.isFinite(Number(n))));
    assert.ok(!/NaN|Infinity/.test(l.shadow));
  }
});
test('midnight boundary is seamless',()=>{
  assert.deepEqual(lightAt(0),lightAt(1440));
  assert.equal(lightAt(1439).wall,lightAt(0).wall);
});
test('window projection moves and shortens near midday',()=>{
  const morning=lightAt(480), noon=lightAt(720), afternoon=lightAt(960);
  assert.notEqual(morning.points,afternoon.points);
  const y=p=>Number(p.points.split(' ')[2].split(',')[1]);
  assert.ok(y(noon)<y(morning));
});
