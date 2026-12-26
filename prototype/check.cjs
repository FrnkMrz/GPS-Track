// Offline checks for the actual scripts loaded by the prototype.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = file => fs.readFileSync(path.join(__dirname, file), 'utf8');
const html = read('index.html');
for (const [, file] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
  if (!file.includes(':')) assert.ok(read(file).length, file);
}
const {snap, route, distance, ways, kinds} = vm.runInNewContext(
  read('network.js') + '\n' + read('routing.js') + '\n({snap, route, distance, ways, kinds})'
);
// The example follows field tracks beside the motorway, not the state road.
const demo = route(snap([49.542, 11.318]), snap([49.5555, 11.3224]));
const demoLength = demo.slice(1).reduce((sum, p, i) => sum + distance(demo[i], p), 0);
assert.ok(demoLength > 1890 && demoLength < 1930, demoLength);
assert.ok(demo.every(([, lon]) => lon < 11.33), 'Beispiel liegt nicht westlich von Schnaittach');
const start = snap([49.554, 11.354]);
const end = snap([49.559, 11.365]);
const line = route(start, end);
assert.ok(line.length > 70);
assert.deepEqual(line[0], start.point);
assert.deepEqual(line.at(-1), end.point);
const length = line.slice(1).reduce((sum, p, i) => sum + distance(line[i], p), 0);
assert.ok(length > 1700 && length < 1740, length);
assert.ok(snap([49, 11]).offset > 30);
// A03: main roads are selectable, the motorway is not.
assert.ok(snap([49.5471301, 11.3435146]).offset < 1, 'St 2236 fehlt');
assert.ok(snap([49.5672396, 11.3311467]).offset > 30, 'A 9 ist im Wegenetz');
// A02: every way has a size, and the state road counts as a main road.
assert.equal(kinds.length, ways.length);
assert.deepEqual([...new Set(kinds)].sort(), [0, 1, 2]);
const stateRoad = ways.findIndex(w => w.some(([, lat, lon]) => lat === 49.5471301 && lon === 11.3435146));
assert.equal(kinds[stateRoad], 2);
console.log('Beispielstrecke geprüft', Math.round(demoLength), 'm, Teststrecke', Math.round(length), 'm');
