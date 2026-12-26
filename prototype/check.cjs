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
process.env.TZ = 'Europe/Berlin';
// A08: known times stay, the rest is shared out by distance.
const {parseTime, parseDuration, formatDuration, timeTo, fillTimes} = vm.runInNewContext(read('times.js') + '\n({parseTime, parseDuration, formatDuration, timeTo, fillTimes})');
const plain = value => JSON.parse(JSON.stringify(value));
assert.equal(parseTime('2026-12-26T07:42:00Z'), Date.UTC(2026, 11, 26, 7, 42));
assert.equal(parseTime('2026-12-26T07:42:00'), Date.UTC(2026, 11, 26, 7, 42));
assert.equal(parseTime('2026-12-26T08:42:00+01:00'), Date.UTC(2026, 11, 26, 7, 42));
assert.deepEqual([parseTime(''), parseTime(undefined), parseTime('heute')], [null, null, null]);
assert.deepEqual(['5:09', '5', '1:05:09', '75:00', '0:00'].map(parseDuration), [309000, 300000, 3909000, 4500000, 0]);
assert.deepEqual(['', 'x', '5:9', '5:60', '1:60:00', '-5'].map(parseDuration), Array(6).fill(null));
assert.deepEqual([0, 309000, 3599600, 3909000].map(formatDuration), ['0:00', '5:09', '1:00:00', '1:05:09']);
assert.deepEqual(plain(fillTimes([0, 100, 200, 400, 500], [null, 1000, null, 3000, null], 500, 700)), [500, 1000, 1666.6666666666665, 3000, 3700]);
assert.deepEqual(plain(fillTimes([0, 0, 10, 10], [5, null, null, 9])), [5, 5, 9, 9]);
assert.equal(fillTimes([0, 1, 2], [5, 4, 6]), null);
assert.equal(fillTimes([0, 1], [null, null]), null);
// Heights: decoding, interpolation, meeting the measured values, climb without noise.
const {terrarium, cells, heightAt, fillHeights, climb} = vm.runInNewContext(read('elevation.js') + '\n({terrarium, cells, heightAt, fillHeights, climb})');
assert.equal(terrarium(129, 144, 128), 400.5);
const around = cells([49.55, 11.35]);
assert.ok(Math.abs(around.reduce((sum, c) => sum + c.weight, 0) - 1) < 1e-9);
assert.ok(around.every(c => /^2177\/139\d$/.test(c.key) && c.offset >= 0 && c.offset < 262144));
// Next to a tile edge the neighbour is needed too.
assert.equal(new Set(cells([49.55, 2177 / 4096 * 360 - 180]).map(c => c.key)).size, 2);
const flat = new Uint8ClampedArray(262144).map((_, i) => [129, 144, 128, 255][i % 4]);
assert.equal(heightAt({get: () => flat}, [49.55, 11.35]), 400.5);
assert.deepEqual(plain(fillHeights([0, 1, 2, 3, 4], [null, 110, null, 130, null], [90, 100, 105, 110, 115])), [100, 110, 120, 130, 135]);
assert.deepEqual(plain(fillHeights([0, 1], [null, null], [90.04, 100])), [90, 100]);
assert.deepEqual(plain(climb([100, 102, 100, 101, 110, 108, 104])), {up: 10, down: 6});
// Clock changes in Germany: 29.03.2026 skips an hour, 25.10.2026 repeats one.
const minutes = (iso, text, direction) => timeTo(Date.parse(iso), text, direction) / 60000;
assert.equal(minutes('2026-03-29T01:30:00+01:00', '03:30', 1), 60);
assert.equal(minutes('2026-03-29T03:30:00+02:00', '01:30:00', -1), 60);
assert.equal(minutes('2026-10-25T01:30:00+02:00', '03:30', 1), 180);
assert.equal(minutes('2026-10-25T02:50:00+02:00', '02:10', 1), 20);
assert.equal(minutes('2026-12-26T23:50:00+01:00', '00:20', 1), 30);
assert.equal(minutes('2026-12-26T00:10:00+01:00', '23:50', -1), 20);
assert.equal(minutes('2026-12-26T14:30:00+01:00', '14:30', 1), 0);
console.log('Beispielstrecke geprüft', Math.round(demoLength), 'm, Teststrecke', Math.round(length), 'm');
