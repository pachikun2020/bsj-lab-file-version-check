import test from 'node:test';
import assert from 'node:assert/strict';
import {compare, limit, timestamp} from '../compare.mjs';
const file = (name, data) => new File([data], name);
test('別名同一・同名別内容・空ファイル', async () => {
  const files = [file('A','abc'),file('B','abc'),file('A','abd'),file('C',''),file('D','')];
  assert.deepEqual((await compare(files)).groups, [[files[0],files[1]],[files[2]],[files[3],files[4]]]);
});
test('上限の境界', () => {
  const sizes = values => limit(values.map(size => ({size})));
  assert.equal(sizes(Array(10).fill(10_000_000)),undefined);
  assert.equal(sizes(Array(11).fill(0)),'count');
  assert.equal(sizes([20_000_000]),undefined);
  assert.equal(sizes([20_000_001]),'size');
  assert.equal(sizes([...Array(5).fill(20_000_000),1]),'total');
});
test('不明日時・読込失敗・中断', async () => {
  assert.equal(timestamp({}),null);
  assert.equal(timestamp({lastModified:0}),0);
  const bad = {arrayBuffer(){throw Error()}};
  assert.deepEqual(await compare([bad]),{groups:[],failed:[bad]});
  assert.equal(await compare([bad],()=>false),undefined);
});
