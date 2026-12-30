// Offline checks for the actual scripts loaded by the prototype.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = file => fs.readFileSync(path.join(__dirname, file), 'utf8');
const html = read('index.html');
for (const file of ['datenschutz/index.html', 'impressum/index.html']) {
  // One page per language, each with its own headings.
  const pages = read(file).split('<div class="page" id="').slice(1);
  assert.deepEqual(pages.map(p => p.slice(0, 2)), ['de', 'en', 'fr', 'it'], file);
  for (const page of pages) {
    const name = file + ' ' + page.slice(0, 2);
    assert.equal((page.match(/<h1\b/g) || []).length, 1, name + ' needs one h1');
    assert.match(page, /<h2\b/, name + ' needs h2 headings');
  }
}
// A01: every figure on the help page is one of ours.
{
  const known = new Set(vm.runInNewContext(read('vendor/strichlauf/strichlauf.js') + ';Object.keys({...STORY_FIGURES, ...STORY_THINGS})', {}));
  const used = [...read('hilfe/index.html').matchAll(/data-items="([^"]+)"/g)].flatMap(m => m[1].split(' ').map(i => i.split(',')[0]));
  assert.ok(used.length > 40);
  assert.deepEqual(used.filter(name => !known.has(name)), []);
}
// A01: the story is taken over unchanged from its own project. A new version brings its sums with it, and the notes name it.
{
  const folder = 'vendor/strichlauf/', sums = read(folder + 'SHA256SUMS').trim().split('\n').map(line => line.split('  '));
  assert.deepEqual(sums.map(([, file]) => file), ['strichlauf.js', 'strichlauf.css']);
  for (const [sum, file] of sums) assert.equal(require('node:crypto').createHash('sha256').update(read(folder + file)).digest('hex'), sum, file + ' von Hand verändert?');
  const [, version] = read(folder + 'strichlauf.js').match(/^\/\*! Strichlauf (\d+\.\d+\.\d+)/);
  assert.ok(read('README.md').includes('Strichlauf ' + version + ' '), 'prototype/README.md nennt nicht Strichlauf ' + version);
  assert.match(read(folder + 'LICENSE-ZEICHNUNGEN.txt'), /^Attribution-NonCommercial 4\.0 International/);
  // Taking over a new one, tried out in a folder of its own: only what is new counts, and nothing changes if something is wrong with it.
  const takeOver = require('./strichlauf.cjs'), trial = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'strichlauf-'));
  try {
    const from = path.join(trial, 'dist'), here = path.join(trial, 'prototype'), to = path.join(here, folder), commit = 'abcdef0123'.repeat(4);
    fs.cpSync(path.join(__dirname, folder), from, {recursive: true});
    fs.cpSync(path.join(__dirname, folder), to, {recursive: true});
    fs.copyFileSync(path.join(__dirname, 'README.md'), path.join(here, 'README.md'));
    const state = () => [...fs.readdirSync(to).map(f => path.join(to, f)), path.join(here, 'README.md')].map(f => fs.readFileSync(f, 'utf8')).join('\0'), before = state();
    assert.equal(takeOver(from, commit, here), false, 'gleicher Stand');
    assert.equal(state(), before);
    const change = (file, how) => fs.writeFileSync(path.join(from, file), how(fs.readFileSync(path.join(__dirname, folder, file), 'utf8')));
    change('strichlauf.js', t => t.replace(/^(\/\*! Strichlauf )[\d.]+/, '$19.8.7') + '// neu\n');
    assert.throws(() => takeOver(from, 'main; rm', here), /volle Nummer/);
    change('LICENSE-ZEICHNUNGEN.txt', () => 'Andere Lizenz');
    assert.throws(() => takeOver(from, commit, here), /andere Lizenz/);
    assert.equal(state(), before);
    change('LICENSE-ZEICHNUNGEN.txt', t => t);
    assert.equal(takeOver(from, commit, here), true);
    assert.match(fs.readFileSync(path.join(here, 'README.md'), 'utf8'), /Strichlauf 9\.8\.7 aus .*Stand abcdef0,/);
    const sum = require('node:crypto').createHash('sha256').update(fs.readFileSync(path.join(from, 'strichlauf.js'))).digest('hex');
    assert.ok(fs.readFileSync(path.join(to, 'SHA256SUMS'), 'utf8').startsWith(sum + '  strichlauf.js\n'));
    assert.equal(takeOver(from, commit, here), false, 'zweimal übernommen');
  } finally { fs.rmSync(trial, {recursive: true, force: true}); }
}
for (const file of ['index.html', 'app.js']) {
  const source = read(file);
  for (const match of source.matchAll(/<a\b[^>]*target=["']_blank["'][^>]*>/g)) {
    assert.match(match[0], /\brel=["'][^"']*\bnoopener\b[^"']*["']/i, file + ' target=_blank needs rel=noopener');
    if (/href=["']https?:/i.test(match[0])) assert.match(match[0], /\brel=["'][^"']*\bnoreferrer\b[^"']*["']/i, file + ' external target=_blank needs rel=noreferrer');
  }
}
for (const [, file] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
  if (!file.includes(':')) assert.ok(read(file.replace(/\/$/, '/index.html')).length, file);
}
// All scripts share one scope. A name used twice would stop the second script.
new vm.Script([...html.matchAll(/<script src="([^"]+\.js)"/g)].map(m => read(m[1])).join('\n;\n'));
// D5: adaptive SVG favicon (light & dark mode) and PNG/Apple fallbacks.
assert.match(read('favicon.svg'), /prefers-color-scheme:\s*dark/);
assert.ok(fs.readFileSync(path.join(__dirname, 'favicon-32.png')).subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])));
assert.ok(fs.readFileSync(path.join(__dirname, 'apple-touch-icon.png')).subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])));
// A11 / D5: only local application icons, with a separate safe zone for launchers.
assert.match(html, /manifest-src 'self'/);
assert.match(html, /<link rel="manifest" href="manifest.webmanifest">/);
const manifest = JSON.parse(read('manifest.webmanifest'));
assert.equal(manifest.name, 'MissingMile');
assert.equal(manifest.start_url, './');
assert.deepEqual(manifest.icons.map(i => [i.sizes, i.purpose]), [
  ['192x192', 'any'], ['512x512', 'any'], ['512x512', 'maskable']
]);
for (const icon of manifest.icons) {
  assert.match(icon.src, /^icons\/[a-z0-9-]+\.png$/);
  assert.equal(icon.type, 'image/png');
  const png = fs.readFileSync(path.join(__dirname, icon.src));
  assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
  assert.equal(png.readUInt32BE(16) + 'x' + png.readUInt32BE(20), icon.sizes);
}
// From, to, metres.
const REFERENCE = [
  [[49.5529811,11.3438671],[49.561275,11.3354391],1415],
  [[49.5506118,11.3627469],[49.5502899,11.343048],2012],
  [[49.5435155,11.3429012],[49.5598599,11.3459492],1974],
  [[49.5555734,11.3688849],[49.5487543,11.3160865],4763],
  [[49.5517251,11.3582996],[49.5511627,11.3660443],920],
  [[49.5572934,11.3521406],[49.5472927,11.3139286],3855],
  [[49.5475532,11.3479221],[49.5635406,11.3640862],2990],
  [[49.5596505,11.3190558],[49.5465369,11.3174817],1891],
  [[49.5597172,11.3546409],[49.545041,11.324041],3662],
  [[49.5646999,11.3246399],[49.5600794,11.3263285],1058],
  [[49.5487682,11.3519456],[49.5647239,11.3317872],2684],
  [[49.5525899,11.3609837],[49.5596955,11.3450223],1708],
  [[49.5594265,11.3396395],[49.5472083,11.3488527],2203],
  [[49.5568074,11.346102],[49.5569003,11.3387269],801],
  [[49.5548665,11.358177],[49.5533578,11.3606677],482],
  [[49.5550336,11.3106124],[49.5522095,11.3664607],4780],
  [[49.5525561,11.3359524],[49.561026,11.3689585],3120],
  [[49.5647728,11.367483],[49.5640041,11.3424481],2368],
  [[49.5574611,11.3399023],[49.5592289,11.3718339],2649],
  [[49.5618029,11.3685624],[49.5585237,11.332002],3317],
  [[49.5510113,11.3675435],[49.545421,11.3310375],3565],
  [[49.5587222,11.3484025],[49.5505801,11.3150912],2986],
  [[49.5579839,11.3698042],[49.5634492,11.3367655],3191],
  [[49.5563189,11.336478],[49.5572635,11.3400792],322],
  [[49.5591136,11.3343198],[49.5507454,11.3561204],2018],
  [[49.5599892,11.3542532],[49.5502173,11.3601994],1597],
  [[49.5559086,11.3180746],[49.5629161,11.3153029],868],
  [[49.5626038,11.3326847],[49.5498699,11.3323865],1699],
  [[49.5589518,11.3558775],[49.554244,11.3137695],4189],
  [[49.5621824,11.3702276],[49.5604913,11.3402653],2892],
  [[49.5571537,11.3577729],[49.5514869,11.3200057],3514],
  [[49.5520616,11.3500698],[49.5576224,11.3305415],1790],
  [[49.5582559,11.3454383],[49.5628242,11.3427761],615],
  [[49.5529123,11.3177776],[49.557348,11.333122],1342],
  [[49.5612904,11.3334025],[49.5471255,11.3556271],2463],
  [[49.5534624,11.3492441],[49.556637,11.336234],1289],
  [[49.556175,11.3473694],[49.5578869,11.3354164],1052],
  [[49.5515533,11.3350704],[49.5605846,11.3335945],1168],
  [[49.5593483,11.3655054],[49.5571471,11.3712216],654],
  [[49.5552061,11.3452266],[49.5589438,11.3600591],1563]
];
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
// A pause at the start of a gap: 2 km from 08:20 to 08:32 with two minutes of rest, km 1 at 08:27.
assert.deepEqual(plain(fillTimes([0, 1000, 2000], [0, null, 720000], 0, 0, new Map([[0, 120000]]))), [0, 420000, 720000]);
// Issue 42: the pause lies where the gap begins, also if that point has no time. Two gaps between the same times keep their own.
assert.deepEqual(plain(fillTimes([0, 100, 200, 300, 400], [0, null, null, null, 1000], 0, 0, new Map([[1, 200], [3, 400]]))), [0, 100, 400, 500, 1000]);
// A06: gaps between segments and jumps inside one. One unit is one metre here.
{
  const {findJumps, buildParts, cutSpots, cutEnds, cutParts, rangeSpots, takeOut} = vm.runInNewContext(read('gaps.js') + '\n({findJumps, buildParts, cutSpots, cutEnds, cutParts, rangeSpots, takeOut})');
  const metres = (a, b) => Math.abs(b[0] - a[0]), line = (from, to, step = 3) => Array.from({length: (to - from) / step + 1}, (_, i) => [from + i * step, 0]);
  const timed = l => l.map((_, i) => i * 1000), jump = [...line(0, 30), ...line(430, 460)];
  assert.deepEqual(plain(findJumps(jump, timed(jump), metres)), [11]);
  assert.deepEqual(plain(findJumps(jump, jump.map(() => null), metres)), [], 'Strecke ohne Zeiten');
  assert.deepEqual(plain(findJumps([...line(0, 30), ...line(90, 120)], timed(line(0, 63)), metres)), [], 'kurzer Aussetzer');
  assert.deepEqual(plain(findJumps(line(0, 1000, 100), timed(line(0, 1000, 100)), metres)), [], 'grobe Aufzeichnung');
  const kinds = segments => plain(buildParts(segments, p => p[0] * 1000, metres)).map(p => (p.gap ? p.rest ? 'Pause' : 'Lücke' : 'Messung') + p.line.length);
  assert.deepEqual(kinds([line(0, 30)]), ['Messung1', 'Messung11']);
  assert.deepEqual(kinds([line(0, 30), line(430, 460), line(470, 500)]), ['Messung1', 'Messung11', 'Lücke2', 'Messung11', 'Pause2', 'Messung11']);
  assert.deepEqual(kinds([jump]), ['Messung1', 'Messung11', 'Lücke2', 'Messung11']);
  assert.deepEqual(kinds([line(0, 30), [[200, 0]], line(430, 460)]), ['Messung1', 'Messung11', 'Lücke2', 'Lücke2', 'Messung11'], 'einzelner Messpunkt');
  // A07: cut at every point of a track with recorded, added and open parts, from both ends. What stays is exactly the rest.
  const a = line(0, 30), b = line(430, 460), c = line(600, 630), all = buildParts([a, b, c], p => p[0] * 1000, metres);
  const mixed = [...all.slice(0, 2), {line: [a.at(-1), [200, 0], b[0]], free: false, closes: true}, ...all.slice(3), {line: [c.at(-1), [700, 0], [800, 0]], free: true}];
  const flat = parts => cutSpots(parts).map(([j, k]) => parts[j].line[k]), points = flat(mixed), before = JSON.stringify(mixed);
  cutSpots(mixed).forEach((spot, i) => {
    for (const [start, rest] of [[false, points.slice(0, i + 1)], [true, points.slice(i)]]) {
      const cut = cutParts(mixed, start, spot);
      assert.deepEqual(plain(flat(cut)), plain(rest), (start ? 'Start ' : 'Ende ') + i);
      assert.ok(cut[0].line.length === 1 && cut.slice(1).every((p, j) => p.line.length > 1 && p.line[0] === cut[j].line.at(-1)));
      assert.ok(cut.every(p => !p.source || p.measured.length === p.line.length && p.measured.every((m, k) => m === p.line[k])));
    }
  });
  assert.equal(JSON.stringify(mixed), before);
  // Only a jump inside a segment is marked, so that the file keeps its segments.
  assert.deepEqual(plain(buildParts([jump, line(600, 630)], p => p[0] * 1000, metres)).filter(p => p.gap).map(p => !!p.joined), [true, false]);
  // The ends on offer never leave an open gap or a rest at the edge. The uncut track is always among them.
  const single = buildParts([[[0, 0]], line(200, 230), line(235, 265), [[500, 0]]], p => p[0] * 1000, metres);
  for (const track of [mixed, all, single]) for (const start of [false, true]) {
    const every = cutSpots(track), ends = cutEnds(track, start), uncut = start ? every[0] : every.at(-1);
    assert.deepEqual(plain(start ? ends[0] : ends.at(-1)), plain(uncut));
    for (const spot of ends.filter(s => String(s) !== String(uncut))) {
      const cut = cutParts(track, start, spot);
      assert.ok(!(start ? cut[1] : cut.at(-1))?.gap, (start ? 'Start ' : 'Ende ') + spot);
    }
  }
  assert.equal(cutEnds(all, false).length, cutSpots(all).length - 2);
  // A07: every piece between two recorded points can be taken out. All points outside stay, a gap lies between the two.
  for (const track of [mixed, all, single]) {
    const flat = parts => cutSpots(parts).map(([j, k]) => parts[j].line[k]), old = JSON.stringify(track), whole = flat(track), spots = rangeSpots(track);
    assert.ok(spots.every(([j, k]) => whole.includes(track[j].line[k])));
    spots.forEach((a, n) => spots.slice(n + 1).forEach(b => {
      const from = track[a[0]].line[a[1]], to = track[b[0]].line[b[1]], next = takeOut(track, a, b);
      assert.deepEqual(plain(flat(next)), plain([...whole.slice(0, whole.indexOf(from) + 1), ...whole.slice(whole.indexOf(to))]));
      assert.ok(next[0].line.length === 1 && next.slice(1).every((p, j) => p.line.length > 1 && p.line[0] === next[j].line.at(-1)));
      assert.equal(next.filter(p => p.gap && !p.rest && !p.joined && p.line[0] === from && p.line[1] === to).length, 1);
      assert.ok(next.every(p => !p.source || p.measured.length === p.line.length));
    }));
    assert.equal(JSON.stringify(track), old);
  }
  // The far end of an added or open part is a recorded point too.
  assert.deepEqual(plain(rangeSpots(mixed)).filter(([j]) => !mixed[j].source), [[2, 2], [4, 1]]);
}
// A06: FIT, written by a separate program. All ways to write the same values, in both byte orders.
{
  const {readFit} = vm.runInNewContext(read('fit.js') + '\n({readFit})', {TextDecoder});
  const {fit, point, timer, semi, stamp} = require('../tests/fit/erzeugen.cjs'), t = Date.UTC(2026, 11, 26, 8);
  const file = fit([[0, {0: ['enum', 4]}], timer(t, 0), point([49.55, 11.35], t), point([49.5501, 11.3501], t + 1000, {height: null, pulse: null, steps: null, temperature: null, power: null}, {big: true}),
    [20, {253: ['uint32', stamp(t + 2000)], 0: ['sint32', null], 1: ['sint32', null], 3: ['uint8', 120]}], timer(t + 5000, 4), timer(t + 60000, 0),
    [20, {0: ['sint32', semi(-33.9)], 1: ['sint32', semi(-70.6)], 2: ['uint16', 5000]}, {short: stamp(t + 61000), extra: true}], [18, {5: ['enum', 1]}], [12, {3: ['string', 'Läufchen']}]], {head: 12});
  const got = plain(readFit(new Uint8Array(file)));
  assert.deepEqual([got.course, got.sport, got.name, got.points.length], [false, 1, 'Läufchen', 3]);
  assert.deepEqual(got.points.map(p => [p.time - t, p.resumed, p.height === null ? null : Math.round(p.height * 10) / 10, p.pulse, p.steps, p.temperature, p.power]),
    [[0, false, 400.4, 140, 84, -3, 250], [1000, false, null, null, null, null, null], [61000, true, 500, null, null, null, null]]);
  got.points.forEach((p, i) => [[49.55, 11.35], [49.5501, 11.3501], [-33.9, -70.6]][i].forEach((v, k) => assert.ok(Math.abs(v - [p.lat, p.lon][k]) < 1e-7)));
  // Two files joined to one, a planned course, and time counted from switching on the watch.
  const joined = readFit(new Uint8Array(Buffer.concat([file, file])));
  assert.deepEqual([joined.points.length, joined.tracks, got.tracks], [6, 2, 1]);
  // A10: what is written can be read. Missing and impossible values stay empty, long names end at a whole letter.
  const {writeFit} = vm.runInNewContext(read('fit.js') + '\n({writeFit})', {TextEncoder, TextDecoder});
  const own = readFit(writeFit([[0, [[0, 'enum', 4]]], [31, [[5, 'string', 'ä'.repeat(200)]]], ...[[300, -5, null], [140, 12, -128]].map(([pulse, warm, power], i) =>
    [20, [[253, 'uint32', 1e9 + i], [0, 'sint32', semi(-33.5)], [1, 'sint32', semi(-70.25)], [3, 'uint8', pulse], [13, 'sint8', warm], [7, 'uint16', power]]])]));
  assert.equal(own.name, 'ä'.repeat(126));
  assert.deepEqual(plain(own.points.map(p => [p.pulse, p.temperature, p.power, +p.lat.toFixed(6), +p.lon.toFixed(6)])), [[null, -5, null, -33.5, -70.25], [140, 12, null, -33.5, -70.25]]);
  const course = readFit(new Uint8Array(fit([[0, {0: ['enum', 6]}], [31, {5: ['string', 'Runde']}], [20, {253: ['uint32', 77], 0: ['sint32', 1], 1: ['sint32', 1]}]])));
  assert.deepEqual([course.course, course.name, course.points[0].time], [true, 'Runde', null]);
  const manyPoints = count => fit([[0, {0: ['enum', 4]}], ...Array.from({length: count}, (_, i) => point([49.55 + i * 0.000001, 11.35], t + i * 1000))]);
  assert.equal(readFit(new Uint8Array(manyPoints(20000))).points.length, 20000, 'genau 20.000 Punkte bleiben zulässig');
  assert.throws(() => readFit(new Uint8Array(manyPoints(20001))), e => e.name === 'FitPointLimitError');
  // Every cut and every changed byte is noticed, and nothing runs for ever.
  for (let n = 1; n < file.length; n++) assert.throws(() => readFit(new Uint8Array(file.subarray(0, n))), undefined, 'gekürzt auf ' + n);
  for (let n = 0; n < file.length; n++) {const bad = new Uint8Array(file); bad[n] ^= 0x15; assert.throws(() => readFit(bad), undefined, 'Byte ' + n)}
}
// Heights: decoding, interpolation, meeting the measured values, climb without noise.
const {terrarium, cells, heightAt, fillHeights, climb, lacking} = vm.runInNewContext(read('elevation.js') + '\n({terrarium, cells, heightAt, fillHeights, climb, lacking})');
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
// A13: across an open break only the height on the same side counts. Without one there the whole recording helps.
assert.deepEqual(plain(fillHeights([0, 1, 1, 2], [110, null, 200, 210], [100, 100, 100, 110], new Set([2]))), [110, 110, 200, 210]);
assert.deepEqual(plain(fillHeights([0, 1, 1, 2], [110, 120, null, 200], [100, 110, 100, 100], new Set([2]))), [110, 120, 200, 200]);
assert.deepEqual(plain(fillHeights([0, 1, 1], [110, 110, null], [100, 100, 50], new Set([2]))), [110, 110, 60]);
// A12: only points without a height and their measured neighbours are asked for, and that is all the calculation needs.
assert.deepEqual(plain(lacking([1, 2, 3, null, null, 4, 5, null])), [2, 3, 4, 5, 6, 7]);
assert.deepEqual(plain(lacking([1, 2, 3])), []);
for (let n = 0; n < 512; n++) for (const breaks of [new Set(), new Set([4]), new Set([2, 6])]) {
  const measured = Array.from({length: 9}, (_, i) => n >> i & 1 ? 100 + i * i : null), terrain = measured.map((_, i) => 90 + 3 * i), some = [];
  for (const i of lacking(measured)) some[i] = terrain[i];
  assert.deepEqual(plain(fillHeights([...terrain.keys()], measured, some, breaks)), plain(fillHeights([...terrain.keys()], measured, terrain, breaks)));
}
assert.deepEqual(plain(climb([100, 102, 100, 101, 110, 108, 104])), {up: 10, down: 6});
// What lies between two segments was not walked: two flat ones at different heights have no climb.
assert.deepEqual(plain(climb([100, 100, 600, 600], new Set([2]))), {up: 0, down: 0});
assert.deepEqual(plain(climb([100, 110, 600, 590], new Set([2]))), {up: 10, down: 10});
// A02: the centre of the map finds the right aerial service in every area, also in enclaves and close to a border.
{
  const {AERIALS, readBorders, areaAt, aerialTile, aerialSource} = vm.runInNewContext(read('aerial.js') + '\n({AERIALS, readBorders, areaAt, aerialTile, aerialSource})', {});
  const borders = readBorders(JSON.parse(read('aerial.json'))), found = new Set();
  for (const [area, lat, lon] of [
    ['BW', 48.776, 9.183], ['BY', 48.137, 11.575], ['BB', 52.52, 13.405], ['BB', 52.4, 13.06], ['HB', 53.076, 8.807], ['BHV', 53.54, 8.58],
    ['HH', 53.55, 9.99], ['HE', 50.11, 8.68], ['HE', 51.315, 9.49], ['HE', 50.08, 8.24], ['MV', 53.63, 11.41], ['NI', 52.37, 9.74], ['NW', 51.228, 6.774],
    ['RP', 49.99, 8.25], ['SL', 49.234, 6.996], ['SN', 51.05, 13.74], ['ST', 52.13, 11.63], ['SH', 54.32, 10.14], ['TH', 50.98, 11.03],
    ['AUT', 48.208, 16.374], ['AUT', 47.268, 11.393], ['AUT', 47.24, 9.6], ['CHE', 46.948, 7.447], ['CHE', 47.053, 9.44], ['LI', 47.14, 9.52],
    // Büsingen is German in the middle of Switzerland, Heligoland an island, Jungholz Austrian behind Bavaria.
    ['BW', 47.697, 8.69], ['SH', 54.181, 7.886], ['AUT', 47.574, 10.447],
    [null, 49.61, 6.13], [null, 48.857, 2.352], [null, 50.075, 14.437], [null, 45.5, 9.19], [null, 0, 0],
  ]) {
    assert.equal(areaAt(borders, lat, lon), area, area + ' ' + lat + ' ' + lon);
    if (area) found.add(area);
  }
  assert.deepEqual([...found].sort(), Object.keys(AERIALS).sort());
  // The page may load images from exactly these servers, and every credit names its source.
  const policy = html.match(/img-src ([^;]+)/)[1].split(' ').filter(h => h.startsWith('https:') && !h.includes('openstreetmap'));
  assert.deepEqual([...new Set(Object.keys(AERIALS).map(a => new URL(aerialTile(a, 16, 34600, 22400)).origin))].sort(), policy.sort());
  for (const area of Object.keys(AERIALS)) assert.match(aerialSource(area), /^(© |Datenquelle: |Plangrundlage: © ).{5}/);
  assert.equal(aerialSource('LI'), 'Plangrundlage: © Liechtensteinische Landesverwaltung, CC BY 4.0');
  const box = new URL(aerialTile('SN', 1, 1, 0)).searchParams.get('BBOX').split(',').map(Number);
  assert.deepEqual(box.map(v => Math.round(v)), [0, 0, 20037508, 20037508]);
}
// A17: the profile. Missing heights get points in between, a break stays a break, a flat route stays flat.
{
  const {profilePoints, profileShape, profileAt, milestones, stonePlaces} = vm.runInNewContext(read('profile.js') + '\n({profilePoints, profileShape, profileAt, milestones, stonePlaces})');
  {
    const many = Array(200000).fill(0).map((_, i) => i);
    assert.equal(profileShape({along: many, heights: many.map(i => i % 300), breaks: new Set()}, 100, 50).high, 299);
  }
  assert.deepEqual(plain(milestones(3500, 1000, 20)), [1, 2, 3]);
  assert.deepEqual(plain(milestones(21100, 1000, 8)), [5, 10, 15, 20]);
  assert.deepEqual(plain(milestones(5000, 1609.344, 20)), [1, 2, 3]);
  assert.deepEqual(plain(milestones(3000, 1000, 20)), [1, 2], 'keine Marke am Ziel');
  assert.deepEqual(plain(milestones(900, 1000, 20)), []);
  // Stones on the map: several in one long step, none in a gap or at the finish, and counted on behind the gap.
  const flat = (a, b) => Math.abs(b[1] - a[1]) * 1000, at = (...x) => x.map(v => [0, v]);
  assert.deepEqual(plain(stonePlaces([{line: at(0)}, {line: at(0, 2.5)}, {line: at(2.5, 7.5), gap: true}, {line: at(7.5, 7.9, 9.7)}], 1000, flat)).map(p => p[1].toFixed(2)), ['1.00', '2.00', '8.00', '9.00']);
  assert.deepEqual(plain(stonePlaces([{line: at(0, 2)}], 1000, flat)), [[0, 1]]);
  assert.deepEqual(plain(stonePlaces([{line: at(0, 0, .9)}], 1000, flat)), []);
  const made = profilePoints([[0, 0], [0, 1], [0, 2], [0, 5]], [0, 120, 240, 240], new Set([3]), [100, 110, null, 90]);
  assert.deepEqual(plain(made.along), [0, 120, 160, 200, 240, 240]);
  assert.deepEqual(plain(made.measured), [100, 110, null, null, null, 90]);
  assert.deepEqual([...made.breaks], [5]);
  const two = {points: [[0, 0], [0, 1], [0, 3], [0, 4]], along: [0, 100, 100, 200], heights: [100, 110, 120, 100], breaks: new Set([2])};
  const shape = profileShape(two, 200, 40);
  assert.deepEqual([shape.low, shape.high, shape.line], [100, 120, 'M0.0 30.0L100.0 20.0M100.0 10.0L200.0 30.0']);
  assert.deepEqual(plain(profileAt(two, 50)), {point: [0, .5], height: 105});
  assert.deepEqual(plain(profileAt(two, 150)), {point: [0, 3.5], height: 110});
  assert.deepEqual(plain(profileAt(two, 999)), {point: [0, 4], height: 100});
}
// A20: the A4 page. Whatever the route looks like, it fits, and nothing covers anything.
{
  const {sheetView, wrapText, fitTitle, roundStep, levels, spread, toPdf} = vm.runInNewContext(read('sheet.js') + '\n({sheetView, wrapText, fitTitle, roundStep, levels, spread, toPdf})', {Uint8Array});
  const wide = [[49.5, 11], [49.51, 12]], tall = [[48, 11.3], [50, 11.31]], spot = [[49.5, 11.3], [49.5, 11.3]];
  const long = Array.from({length: 200000}, (_, i) => [49 + i / 1e5, 11]);
  for (const line of [wide, tall, spot, long]) {
    const view = sheetView([line], 714, 600, 46);
    for (const p of [line[0], line.at(-1)]) {
      const [x, y] = view.at(p);
      assert.ok(x > 45.9 && x < 668.1 && y > 45.9 && y < 554.1, [x, y].join());
    }
    assert.ok(view.size <= 256 * 2 ** 17 && view.bounds[0][0] < view.bounds[1][0] && view.bounds[0][1] < view.bounds[1][1]);
  }
  // North is up, east is right, and the scale is that of the map.
  const view = sheetView([[[49.5, 11.3], [49.51, 11.32]]], 714, 600, 46), [a, b] = [view.at([49.5, 11.3]), view.at([49.51, 11.32])];
  assert.ok(b[0] > a[0] && b[1] < a[1]);
  const walked = Math.hypot(.01 * 111319.49, .02 * 111319.49 * Math.cos(49.505 * Math.PI / 180));
  assert.ok(Math.abs(Math.hypot(b[0] - a[0], b[1] - a[1]) * view.meters / walked - 1) < .002);
  const measure = (t, size) => t.length * size * .6;
  assert.deepEqual(plain(fitTitle('Kurz', 714, measure)), {size: 33, lines: ['Kurz']});
  for (const name of ['x'.repeat(80), 'Runde um den See und zurück durch den Wald nach Hause, dann noch einmal rundherum', 'W W '.repeat(20), 'Donaudampfschifffahrtsgesellschaftskapitänsrunde am See']) {
    const {size, lines} = fitTitle(name, 714, measure);
    assert.ok(lines.length <= 2 && lines.every(l => l && measure(l, size) <= 714), name);
  }
  assert.deepEqual(plain(fitTitle('Donaudampfschifffahrtsgesellschaftskapitänsrunde am See', 714, measure).lines), ['Donaudampfschifffahrtsgesellschaftskapitänsrunde am', 'See']);
  assert.match(fitTitle('x'.repeat(200), 714, measure).lines[1], /…$/);
  assert.deepEqual(plain(wrapText('', 100, t => t.length)), ['']);
  assert.deepEqual([999, 1000, 4.9, 270].map(roundStep), [500, 1000, 2, 200]);
  for (const [low, high] of [[100, 140], [-3, 37], [105, 341], [300, 4800], [0, 9000]]) {
    const list = levels(low, high);
    assert.ok(list.length >= 2 && list.length <= 5 && list.every(h => h >= low && h <= high), low + ' bis ' + high + ': ' + list);
  }
  // Out and back: the same places twice, and none of the stones is hidden.
  const both = spread([[100, 100], [200, 100], [300, 100], [300, 100], [200, 100], [100, 100]], [[100, 100]], 23);
  both.forEach((s, i) => both.slice(i + 1).forEach(t => assert.ok(Math.hypot(s.to[0] - t.to[0], s.to[1] - t.to[1]) >= 22.99)));
  assert.equal(both[1].at, both[1].to);
  // The PDF: every entry of its table points to the object it names.
  const parts = toPdf(Uint8Array.from([255, 216, 255, 217]), 10, 20, {title: 'Ä (1)', text: 'Länge: 5 km', language: 'de'});
  const pdf = Buffer.concat(parts.map(p => Buffer.from(p))).toString('latin1'), at = +/startxref\n(\d+)/.exec(pdf)[1];
  assert.ok(pdf.startsWith('%PDF-1.7') && pdf.startsWith('xref\n0 9\n', at));
  [...pdf.slice(at).matchAll(/^(\d{10}) 00000 n $/gm)].forEach((m, i) => assert.ok(pdf.startsWith(i + 1 + ' 0 obj\n', +m[1]), 'Objekt ' + (i + 1)));
  assert.ok(pdf.includes('/Title<FEFF00c40020002800310029>') && pdf.includes('/Length 4>>\nstream\n\u00ff\u00d8\u00ff\u00d9\nendstream'));
  const escaped = Buffer.concat(toPdf(Uint8Array.from([255, 217]), 10, 20, {title:'x', text:'y', language:'de(\\test)', link:{url:'https://example.test/a(b)\\c',label:'Link',box:[0,0,1,1]}}).map(p=>Buffer.from(p))).toString('latin1');
  assert.ok(escaped.includes('/Lang(de\\(\\\\test\\))'));
  assert.ok(escaped.includes('/URI(https://example.test/a\\(b\\)\\\\c)'));
}
// The code in the PDF can be clicked. Its place counts from the lower edge there, and the table still names every object.
{
  const {toPdf} = vm.runInNewContext(read('sheet.js') + '\n({toPdf})', {Uint8Array});
  const parts = toPdf(Uint8Array.from([255, 217]), 10, 20, {title: 'x', text: 'y', language: 'de', link: {url: 'https://missingmile.de/#t1.123', label: 'Öffnen', box: [397, 0, 397, 1123]}});
  const pdf = Buffer.concat(parts.map(p => Buffer.from(p))).toString('latin1'), at = +/startxref\n(\d+)/.exec(pdf)[1];
  assert.ok(pdf.startsWith('xref\n0 11\n', at));
  [...pdf.slice(at).matchAll(/^(\d{10}) 00000 n $/gm)].forEach((m, i) => assert.ok(pdf.startsWith(i + 1 + ' 0 obj\n', +m[1]), 'Objekt ' + (i + 1)));
  assert.match(pdf, /\/Annots\[9 0 R\]/);
  const [x, y, right, top] = /\/Subtype\/Link\/Rect\[([\d. -]+)\].*\/URI\(https:\/\/missingmile\.de\/#t1\.123\)/.exec(pdf)[1].split(' ').map(Number);
  assert.ok(Math.abs(x - 297.64) < .01 && Math.abs(y) < .2 && Math.abs(right - 595.28) < .01 && Math.abs(top - 841.89) < .01);
}
// A21: a track in a link. Never further off than promised, with its gaps and its name, whatever it looks like.
const linkTools = () => vm.runInNewContext(read('routing.js') + read('link.js') + '\n({packLines, linkEnd, readLink, LinkProblem, LINK_LEVELS, checkSum, bytesToText, distance})', {TextEncoder, TextDecoder, URL});
{
  const {packLines, linkEnd, readLink, LinkProblem, LINK_LEVELS, checkSum, bytesToText} = linkTools();
  // Metres from a point to a line, computed apart from the code that is checked. Beyond the date line the nearer turn counts.
  const offLine = ([lat, lon], line) => {
    const kx = 111319.49 * Math.cos(lat * Math.PI / 180), near = l => ((l - lon + 540) % 360 - 180) * kx, up = l => (l - lat) * 111319.49;
    let best = Infinity;
    for (let i = 0; i < Math.max(1, line.length - 1); i++) {
      const a = line[i], b = line[i + 1] || a, x = near(a[1]), y = up(a[0]), dx = near(b[1]) - x, dy = up(b[0]) - y;
      const t = Math.max(0, Math.min(1, -(x * dx + y * dy) / (dx * dx + dy * dy || 1)));
      best = Math.min(best, Math.hypot(x + t * dx, y + t * dy));
    }
    return best;
  };
  let seed = 7;
  const chance = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const walk = (lat, lon, n, step = 1e-4) => {let way = chance() * 6; return Array.from({length: n}, () => {way += (chance() - .5) * .8; lat += Math.sin(way) * step; lon += Math.cos(way) * step; return [lat, (lon + 540) % 360 - 180]})};
  const round = walk(49.55, 11.35, 700);
  const cases = {
    Runde: ['Müßiggang am Bach 🏃', [[...round, round[0]]]], Lücke: ['', [walk(49.5, 11.3, 200), walk(49.53, 11.31, 90), walk(49.54, 11.32, 1)]],
    'langer Name': ['Ä'.repeat(80), [walk(49.5, 11.3, 50)]], 'zwei Punkte': ['x', [[[49.5, 11.3], [49.5, 11.30002]]]], 'ein Ort': ['x', [[[49.5, 11.3], [49.5, 11.3]]]],
    Süden: ['S', [walk(-33.9, -70.6, 300)]], Datumsgrenze: ['D', [walk(-17, 179.999, 300, 3e-4)]], 'andere Richtung': ['D', [walk(-17, -179.999, 300, 3e-4)]], Norden: ['N', [walk(78.2, 15.6, 300)]], Äquator: ['A', [walk(0, 0, 400)]]
  };
  for (const [what, [name, lines]] of Object.entries(cases)) for (const most of LINK_LEVELS) for (const digits of [true, false]) {
    const end = linkEnd(packLines(lines, name, most), digits), back = readLink(end);
    assert.match(end, digits ? /^#t1\.\d+$/ : /^#t1-[0-9a-z]+$/);
    assert.equal(back.name, name, what);
    assert.equal(back.off, most);
    assert.equal(back.lines.length, lines.length, what);
    lines.forEach((line, i) => {
      const far = Math.max(...line.map(p => offLine(p, back.lines[i])), ...back.lines[i].map(p => offLine(p, line)));
      assert.ok(far <= most + .1, what + ': ' + far + ' m statt ' + most);
      for (const at of [0, -1]) assert.ok(offLine(line.at(at), [back.lines[i].at(at)]) < most, what + ': Ende versetzt');
    });
    if (what === 'Runde') assert.deepEqual(plain(back.lines[0][0]), plain(back.lines[0].at(-1)));
  }
  // 43 km fit into a code whose cells can still be printed large enough, also with bends, hairpins or a noisy recording (user, 28.12.2026).
  const qrcode = require('qrcode-generator'), noise = () => Math.sqrt(-2 * Math.log(chance())) * Math.cos(6.28318 * chance());
  const marathon = (step, bend, metres) => {
    let lat = 49.5, lon = 11.3, way = 0, turn = 0, off = [0, 0];
    const f = Math.exp(-step / 60), g = Math.sqrt(1 - f * f);
    return Array.from({length: Math.ceil(43400 / step) + 1}, () => {
      turn = turn * .93 + (chance() - .5) * bend; way += turn;
      lat += Math.sin(way) * step / 111319; lon += Math.cos(way) * step / 72300;
      off = off.map(v => f * v + g * metres * noise());
      return [lat + off[0] / 111319, lon + off[1] / 72300];
    });
  };
  const hairpins = Array.from({length: 431}, (_, i) => [49.5 + i * 2e-4, 11.3 + i % 2 * .00138]);
  for (const [what, line] of Object.entries({glatt: marathon(12, .1, 0), kurvig: marathon(12, .25, 0), 'GPS 3 m': marathon(3, .05, 3), 'GPS 6 m': marathon(3, .05, 6), 'GPS 6 m, kurvig': marathon(3, .12, 6), Serpentinen: hairpins})) {
    const fits = LINK_LEVELS.find(most => {
      try { const code = qrcode(25, 'L'), end = linkEnd(packLines([line], 'Mein erster Marathon im Fränkischen', most), true); code.addData('https://missingmile.de/#t1.', 'Byte'); code.addData(end.slice(4), 'Numeric'); code.make(); return true; } catch { return false; }
    });
    assert.ok(fits <= 28, what + ': 43 km erst mit ' + fits + ' m');
  }
  // Version 1 stays readable: a link printed today must open in years. Never change this line, add a version instead.
  assert.deepEqual(plain(readLink('#t1-ox53ubvjhvx8asrc3zcbz9yn220ae9kmhqd9f3og9594o90akw7jfnjo')), {name: 'Müßige Runde', lines: [[[49.55, 11.35], [49.551, 11.352], [49.5525, 11.351]], [[49.554, 11.355], [49.555, 11.3575]]], off: 5});
  // Whatever is cut off, mistyped or foreign is refused and never drawn.
  const good = linkEnd(packLines(cases.Lücke[1], 'Test', 5), false), problem = (text, newer) => assert.throws(() => readLink(text), e => e instanceof LinkProblem && !!e.newer === !!newer, text.slice(0, 40));
  for (let i = 1; i < good.length; i += 7) problem(good.slice(0, i));
  for (let i = 4; i < good.length; i += 11) problem(good.slice(0, i) + (good[i] === 'a' ? 'b' : 'a') + good.slice(i + 1));
  for (const text of ['#', '#start', '#17/49.5/11.3', '#t0-abc', '#t1-', '#t1.', '#t1.12ab', '#t1-äöü', '#%', '#t1-' + 'z'.repeat(30000), good + 'x', '#<script>']) problem(text);
  problem('#t2-abc', true);
  problem('#t17.123', true);
  // Written by somebody else with a correct check sum: nonsense and endless lengths are refused as well.
  for (let n = 0; n < 3000; n++) {
    const body = Uint8Array.from({length: 1 + n % 60}, () => n % 3 ? Math.floor(chance() * 256) : Math.floor(chance() * 4)), sum = checkSum(body);
    try {
      const {name, lines} = readLink('#t1-' + bytesToText([sum >> 8, sum & 255, ...body], 36));
      assert.ok(name.length <= 80 && lines.flat().length <= 20000 && lines.flat().every(([a, b]) => Math.abs(a) <= 90 && Math.abs(b) <= 180));
    } catch (e) { assert.ok(e instanceof LinkProblem, e.stack); }
  }
  // Capitals and signs written in another way come from some programs.
  assert.deepEqual(plain(readLink(good.toUpperCase().replace('#T1', '#t1'))), plain(readLink(good)));
  const began = Date.now(), recording = walk(49.5, 11.3, 20000, 3e-5);
  packLines([recording], 'x', 10);
  assert.ok(Date.now() - began < 3000, 'Link braucht ' + (Date.now() - began) + ' ms');
}
// Clock changes in Germany: 29.03.2026 skips an hour, 25.10.2026 repeats one.
const minutes = (iso, text, direction) => timeTo(Date.parse(iso), text, direction) / 60000;
assert.equal(minutes('2026-03-29T01:30:00+01:00', '03:30', 1), 60);
assert.equal(minutes('2026-03-29T03:30:00+02:00', '01:30:00', -1), 60);
assert.equal(minutes('2026-10-25T01:30:00+02:00', '03:30', 1), 180);
assert.equal(minutes('2026-10-25T02:50:00+02:00', '02:10', 1), 20);
assert.equal(minutes('2026-12-26T23:50:00+01:00', '00:20', 1), 30);
assert.equal(minutes('2026-12-26T00:10:00+01:00', '23:50', -1), 20);
assert.equal(minutes('2026-12-26T14:30:00+01:00', '14:30', 1), 0);
// All scripts of the page share their names. One declared twice would stop a whole file from loading.
{
  const page = [...read('index.html').matchAll(/<script src="([\w-]+\.js)">/g)].map(m => m[1]);
  assert.ok(page.includes('app.js') && page.includes('direction.js'));
  new vm.Script(page.map(read).join('\n;\n'), {filename: 'alle Skripte der Seite'});
}
// A15: every text has an English, French and Italian form with the same values, and none is left over. The fixed page is compared in the browser as well.
{
  const vmContext = {Intl, navigator: {language: 'de-DE'}, localStorage: {getItem: () => null}, formatDuration: ms => String(ms)};
  const texts = {Englisch: ['texts-en.js', 'ENGLISH'], Französisch: ['texts-fr.js', 'FRENCH'], Italienisch: ['texts-it.js', 'ITALIAN']}, used = new Set();
  assert.doesNotMatch(read('aerial.js'), /say`/, 'aerial.js nennt nur Quellen im Wortlaut der Anbieter');
  for (const file of ['app.js', 'gpx.js', 'formats.js', 'export.js', 'save.js', 'fit.js', 'times.js', 'gaps.js', 'elevation.js', 'routing.js', 'lay.js', 'direction.js', 'profile.js', 'sheet.js', 'story.js', 'find.js', 'update.js', 'link.js', 'share.js']) {
    const code = read(file), texts = [...code.matchAll(/say`((?:[^`$]|\$\{[^{}`]*\})*)`/g)].map(m => m[1].replace(/\$\{[^{}]*\}/g, '{}'));
    assert.equal(texts.length, code.split('say`').length - 1, file + ': Text nicht lesbar');
    texts.forEach(t => used.add(t));
    // German outside of say would stay German.
    for (const line of code.split('\n')) if (!/^\s*\/\/|console\.info|attribution:|Error\('FIT/.test(line)) {
      const rest = line.replace(/say`[^`]*`/g, '').replace(/\/\/ .*$/, '');
      assert.doesNotMatch(rest, /'[^']*(?:[äöüß„]|\b(?:der|die|das|nicht|Punkt|Strecke|Datei)\b)[^']*'/, file + ': ' + line.trim());
    }
  }
  const holes = t => (t.match(/\{\d?\}/g) || []).length;
  for (const [name, [file, constant]] of Object.entries(texts)) {
    const all = vm.runInNewContext(read(file) + '\n' + constant, {});
    for (const text of used) assert.ok(all[text], name + ' fehlt: ' + text);
    for (const [german, text] of Object.entries(all)) {
      assert.ok(used.has(german) || html.includes(german), 'Text wird nicht mehr gebraucht: ' + german);
      assert.equal(holes(text), holes(german), name + ': ' + german);
      assert.doesNotMatch(text.replace('offene Daten Österreichs', ''), /[äöüß„]/, name + ': ' + german);
    }
  }
  const {browserView, view} = vm.runInNewContext(read('texts-en.js') + read('texts-fr.js') + read('texts-it.js') + read('language.js') + `
({browserView, view: (l, u) => {language = l; units = u; return [km(10000), far(1609.344), near(30), near(4), near(151), height(100), pace(300000, 1000), say\`Von \${1} bis \${2}, \${'{}'}.\`, say\`Neu\`]}})`, vmContext);
  for (const [tag, ...expected] of [['de-DE', 'de', 'km'], ['de', 'de', 'km'], ['de-US', 'de', 'mi'], ['en-US', 'en', 'mi'], ['en-GB', 'en', 'mi'], ['en-AU', 'en', 'km'], ['fr-FR', 'fr', 'km'], ['fr-CH', 'fr', 'km'], ['de-CH', 'de', 'km'], ['it-CH', 'it', 'km'], ['it-IT', 'it', 'km'], ['fr-CA', 'fr', 'km'], ['es-ES', 'en', 'km'], ['sv', 'en', 'km'], ['', 'en', 'km'], ['??', 'en', 'km']])
    assert.deepEqual(plain(Object.values(browserView(tag))), expected, tag);
  assert.deepEqual(plain(view('de', 'km')), ['10,00', '1,61 km', '30 m', '4 m', '151 m', '100 m', '300000 min/km', 'Von 1 bis 2, {}.', 'Neu']);
  assert.deepEqual(plain(view('en', 'mi')), ['6.21', '1.00 mi', '100 ft', '13 ft', '500 ft', '328 ft', '482803.2 min/mi', 'From 1 to 2, {}.', 'New']);
  assert.deepEqual(plain(view('fr', 'km')), ['10,00', '1,61 km', '30 m', '4 m', '151 m', '100 m', '300000 min/km', 'De 1 à 2, {}.', 'Nouveau']);
  assert.deepEqual(plain(view('it', 'km')), ['10,00', '1,61 km', '30 m', '4 m', '151 m', '100 m', '300000 min/km', 'Da 1 a 2, {}.', 'Nuovo']);
}
console.log('Zeiten und Höhen geprüft');
const network = () => vm.runInNewContext(read('routing.js') + read('lay.js') + '\n({layLine, besideLine, toPoint, snap, route, match, ease, distance, addTile, tilesAround, nodes, loaded, edges})');
const lengthOf = (line, distance) => line.slice(1).reduce((sum, p, i) => sum + distance(line[i], p), 0);

// A03: ways that meet are joined, ways that cross on two levels are not. One unit is about 20 cm.
// Every case asks for the way from the first to the second point.
{
  const X = 17416, Y = 11176;
  const joined = (tiles, from, to) => {
    const net = network();
    for (const [x, features] of tiles) net.addTile(X + x, Y, features.map(([lines, more]) => ({kind_detail: 'path', lines, ...more})));
    const at = ([x, y]) => { const w = 4096 * 2 ** 15; return [Math.atan(Math.sinh(Math.PI * (1 - 2 * (Y * 4096 + y) / w))) * 180 / Math.PI, (X * 4096 + x) / w * 360 - 180]; };
    const a = net.snap(at(from)), b = net.snap(at(to));
    assert.ok(a.offset < 1 && b.offset < 1);
    return net.route(a, b) !== null;
  };
  const across = [[[100, 1000], [2000, 1000]]], down = [[[1000, 100], [1000, 2000]]];
  const cross = more => joined([[0, [[across], [down, more]]]], [200, 1000], [1000, 200]);
  assert.equal(cross(), true, 'Kreuzung ohne gemeinsamen Punkt');
  assert.equal(cross({is_bridge: true}), false, 'Brücke');
  assert.equal(cross({is_tunnel: true}), false, 'Unterführung');
  // A corner of the bridge right above a corner of the way below.
  assert.equal(joined([[0, [[[[[100, 1000], [1000, 1000], [2000, 1000]]]], [[[[1000, 100], [1000, 1000], [1000, 2000]]], {is_bridge: true}]]]], [200, 1000], [1000, 200]), false, 'Brücke mit Punkt über dem Weg');
  // The bridge is reached from its end.
  assert.equal(joined([[0, [[down, {is_bridge: true}], [[[[1000, 2000], [1500, 2500]]]]]]], [1000, 200], [1400, 2400]), true, 'Brückenende');
  // A way ending below a bridge is not connected, stairs meeting a corner of it are.
  const below = [[[1000, 1000], [1000, 2000]]];
  for (const more of [{is_bridge: true}, {is_tunnel: true}])
    assert.equal(joined([[0, [[across, more], [below]]]], [200, 1000], [1000, 1900]), false, 'Wegende unter der Brücke');
  // Issue 43: a way ending at a corner of a bridge or tunnel is no proof of access. Stairs and a ramp on the same level are.
  const cornered = [[[100, 1000], [1000, 1000], [2000, 1000]]];
  for (const level of [{is_bridge: true}, {is_tunnel: true}]) {
    const meets = more => joined([[0, [[cornered, level], [below, more]]]], [200, 1000], [1000, 1900]);
    for (const kind_detail of ['path', 'footway', 'track', 'residential']) assert.equal(meets({kind_detail}), false, kind_detail);
    assert.equal(meets({kind_detail: 'steps'}), true, 'Treppe');
    // The end of the bridge is open to every way, also if the tile has rounded it by one unit.
    for (const x of [1000, 1001]) assert.equal(joined([[0, [[[[[100, 1000], [500, 1000], [x, 1000]]], level], [below]]]], [200, 1000], [1000, 1900]), true, 'Ende ' + x);
    assert.equal(meets(level), true, 'Rampe auf derselben Ebene');
    assert.equal(meets({is_bridge: !level.is_bridge, is_tunnel: !level.is_tunnel}), false, 'andere Ebene');
  }
  // A way ends beside a line without a corner there, or a piece of a metre is missing.
  for (const [gap, expected] of [[0, true], [2, true], [6, true], [12, false]])
    assert.equal(joined([[0, [[across], [[[[1000, 1000 + gap], [1000, 2000]]]]]]], [200, 1000], [1000, 1900]), expected, 'Einmündung ' + gap);
  // Two ways side by side, 2 m apart.
  assert.equal(joined([[0, [[across], [[[[100, 1010], [2000, 1010]]]]]]], [200, 1000], [200, 1010]), false, 'Parallelweg');
  // From tile to tile, with the overlap and rounding of real tiles. Loaded in any order.
  const left = [0, [[[[[3000, 1000], [4160, 1058]]]]]], right = [1, [[[[[-64, 1052], [900, 1100]]]]]];
  assert.equal(joined([left, right], [3100, 1005], [4900, 1097]), true, 'Kachelgrenze');
  assert.equal(joined([right, left], [3100, 1005], [4900, 1097]), true, 'Kachelgrenze umgekehrt');
  assert.equal(joined([left, [1, [[[[[-64, 1052], [900, 1100]]], {is_bridge: true}]]]], [3100, 1005], [4900, 1097]), false, 'Brücke an der Kachelgrenze');
  assert.equal(joined([[0, [[across, {access: 'private'}], [across, {kind_detail: 'motorway'}], [down]]]], [1000, 200], [1000, 1900]), true);
  const closed = network();
  closed.addTile(X, Y, [{kind_detail: 'motorway', lines: across}, {kind_detail: 'trunk', lines: across}, {kind_detail: 'track', access: 'private', lines: across}, {kind_detail: 'rail', lines: across}]);
  assert.equal(closed.nodes.size, 0, 'gesperrte Wege');
  // A05: a recording beside an L-shaped way. The corner stays in the line, wherever a measured point was placed on it.
  for (const shift of [0, 3, 7, 10, 14, 20, 25, 30, 35]) for (const side of [-12, 0, 12]) {
    const net = network(), at = (x, y) => net.toPoint(X * 4096 + x, Y * 4096 + y);
    net.addTile(X, Y, [{kind_detail: 'path', lines: [[[500, 1000], [1500, 1000], [1500, 2000]]]}]);
    const walk = []; for (let m = shift; m < 2000; m += 40) walk.push(m < 1000 ? at(500 + m, 1000 + side) : at(1500 + side, m));
    const laid = net.layLine(walk, () => {}, () => {}), corner = at(1500, 1000);
    const near = Math.min(...laid.slice(1).map((p, i) => net.besideLine(corner, [laid[i], p])));
    assert.ok(near < .35, 'Ecke um ' + near.toFixed(1) + ' m abgeschnitten, Versatz ' + shift + '/' + side);
  }
  // Waiting behind a corner that was cut: the many points at one place must not pull the others along.
  {
    const net = network(), at = (x, y) => net.toPoint(X * 4096 + x, Y * 4096 + y), step = 10;
    net.addTile(X, Y, [{kind_detail: 'path', lines: [[[500, 1000], [1500, 1000], [1500, 2000]]]}]);
    const walk = [];
    for (let x = 500; x <= 1420; x += step) walk.push(at(x, 1000));
    for (let n = 1; n < 12; n++) walk.push(at(1420 + n * 80 / 12, 1000 + n * 80 / 12));
    for (let y = 1080; y <= 2000; y += step) walk.push(at(1500, y));
    const biggest = rest => {
      const line = walk.flatMap((p, i) => i === 116 ? Array(1 + rest).fill(0).map(() => [...p]) : [p]), places = new Map();
      net.layLine(line, (p, old) => places.set(old, p), () => {});
      return Math.max(...line.slice(1).map((p, i) => net.distance(places.get(line[i]) || line[i], places.get(p) || p)));
    };
    const calm = biggest(0), waited = biggest(100);
    assert.ok(waited < calm * 1.3, 'Sprung ' + waited.toFixed(2) + ' m statt ' + calm.toFixed(2) + ' m');
  }
  // A16: a real turn stays, also when it lies less than 10 m behind the last point that was looked at.
  {
    const net = network(), at = m => net.toPoint(X * 4096 + 500 + m / .1985, Y * 4096 + 1000);
    net.addTile(X, Y, [{kind_detail: 'path', lines: [[[100, 1000], [3000, 1000]]]}]);
    for (const walk of [[0, 11, 18, 11, 0], [0, 4, 8, 12, 16, 19, 16, 12, 8, 4, 0], [0, 30, 60, 67, 60, 30]]) {
      const line = walk.map(at), laid = net.layLine(line, () => {}, () => {});
      assert.ok(Math.abs(lengthOf(laid, net.distance) - lengthOf(line, net.distance)) < 1.5, walk + ': ' + lengthOf(laid, net.distance));
    }
  }
  // Farm, forest and delivery traffic only: that is about vehicles.
  for(const access of ['agricultural','forestry','delivery'])assert.equal(joined([[0, [[across, {access}], [down]]]], [200, 1000], [1000, 200]), true, access);
  for(const access of ['private','no','customers','military'])assert.equal(((n) => (n.addTile(X, Y, [{kind_detail: 'path', access, lines: across}]), n.nodes.size))(network()), 0, access);
  // Room for detours around both ends, a limit for long distances.
  const {tilesAround} = closed;
  assert.equal(tilesAround([[49.55, 11.35]]).length <= 4, true);
  assert.equal(tilesAround([[49.55, 11.35], [49.60, 11.42]]).length <= 150, true);
  assert.equal(tilesAround([[49.55, 11.35], [49.9, 11.35]]), null);
}

(async () => {
  // A06 P2-2: malformed ZIP and GeoJSON inputs are rejected within bounded parsing work.
  {
    class FileProblem extends Error{}
    const say=(parts,...values)=>parts.reduce((out,part,i)=>out+part+(values[i]??''),'');
    const {openGeoJson,unzip}=vm.runInNewContext(read('formats.js')+'\n({openGeoJson,unzip})',{FileProblem,MAX_BYTES:5000000,TextDecoder,Blob,DataView,Uint8Array,window:{},say});
    const failed=e=>e.constructor.name==='FileProblem';
    let deep={type:'LineString',coordinates:[[11.35,49.55],[11.351,49.551]]};
    for(let i=0;i<17;i++)deep={type:'GeometryCollection',geometries:[deep]};
    for(const input of [deep,{type:'GeometryCollection',geometries:{}},{type:'LineString',coordinates:{}}])assert.throws(()=>openGeoJson(JSON.stringify(input)),failed);
    const {zip}=require('../tests/fit/erzeugen.cjs'),fake=Buffer.alloc(5000000);fake.set(Buffer.from('PK\u0003\u0004'));
    const bad=zip([['lauf.gpx',Buffer.from('<gpx/>')]]);bad.writeUInt32LE(0,0);
    await assert.rejects(unzip(new Uint8Array(fake).buffer),failed);
    await assert.rejects(unzip(new Uint8Array(bad).buffer),failed);
  }
  // The real ways around Schnaittach.
  // A23: beyond the border of the five countries the ways of the base map stay, inside they give way to the details.
  const {baseFilter, clipRing} = await import('./basemap/ways.mjs');
  const land = {type: 'MultiPolygon', coordinates: [[[[10, 48], [12, 48], [12, 50], [10, 50], [10, 48]]], [[[11.9, 48], [14, 48], [14, 50], [11.9, 50], [11.9, 48]]]]};
  assert.equal(baseFilter(land, [10.5, 48.5, 11, 49]), false);
  assert.equal(baseFilter(land, [12.5, 48.5, 13, 49]), false);
  assert.equal(baseFilter(land, [20, 48.5, 21, 49]), true);
  assert.deepEqual(clipRing([[10, 48], [12, 48], [12, 50], [10, 50]], [9, 47, 11, 49]).sort().join(' '), '10,48 10,49 11,48 11,49');
  const mixed = baseFilter(land, [9, 48.5, 11, 49]);
  assert.deepEqual([mixed[0], mixed[1][0], mixed[1][1].coordinates.length], ['!', 'within', 1]);
  assert.deepEqual(mixed[1][1].coordinates[0][0].at(-1), mixed[1][1].coordinates[0][0][0]);
  const {PMTiles} = await import('pmtiles'), {VectorTile} = await import('@mapbox/vector-tile'), {PbfReader} = await import('pbf');
  const file = fs.readFileSync(path.join(__dirname, '../tests/fixtures/schnaittach.pmtiles'));
  const archive = new PMTiles({getKey: () => 'test', getBytes: async (at, length) => ({data: new Uint8Array(file.subarray(at, at + length)).buffer})});
  const net = network(), {layLine, snap, route, match, ease, distance} = net;
  for (let x = 17412; x <= 17420; x++) for (let y = 11173; y <= 11178; y++) {
    const roads = new VectorTile(new PbfReader(new Uint8Array((await archive.getZxy(15, x, y)).data))).layers.roads;
    net.addTile(x, y, Array.from({length: roads.length}, (_, i) => {
      const way = roads.feature(i);
      return {...way.properties, lines: way.loadGeometry().map(l => l.map(p => [p.x, p.y]))};
    }));
  }
  // The example follows field tracks beside the motorway, not the state road.
  const demo = route(snap([49.542, 11.318]), snap([49.5555, 11.3224])), demoLength = lengthOf(demo, distance);
  assert.ok(demoLength > 1890 && demoLength < 1930, demoLength);
  assert.ok(demo.every(([, lon]) => lon < 11.33), 'Beispiel liegt nicht westlich von Schnaittach');
  const start = snap([49.554, 11.354]), end = snap([49.559, 11.365]), line = route(start, end), length = lengthOf(line, distance);
  assert.ok(line.length > 70);
  assert.deepEqual(line[0], start.point);
  assert.deepEqual(line.at(-1), end.point);
  assert.ok(length > 1700 && length < 1740, length);
  assert.equal(snap([49, 11]).offset > 30, true);
  // A07: a measured track beside the way finds back to it, also past the crossings.
  const steps = []; for (let i = 1; i < line.length; i++) { const n = Math.ceil(distance(line[i - 1], line[i]) / 10); for (let k = 0; k < n; k++) steps.push([0, 1].map(c => line[i - 1][c] + (line[i][c] - line[i - 1][c]) * k / n)); }
  let seed = 7, dx = 0, dy = 0;
  const drift = () => { seed = seed * 16807 % 2147483647; return seed / 2147483647 - .5; };
  const measured = steps.map(p => { dx = dx * .9 + drift() * 7; dy = dy * .9 + drift() * 7; return [p[0] + dy / 111319.49, p[1] + dx / 72000]; });
  const places = match(measured);
  assert.equal(places.length, steps.length);
  assert.ok(places.filter((p, i) => !p.free && distance(p.point, steps[i]) < 12).length > steps.length * .97, 'Track nicht auf seinen Wegen');
  assert.ok(match([[49, 11], [49.001, 11]]).every(p => p.free), 'Ohne Wege bleibt der Punkt, wo er ist');
  // A05: the whole track on its ways. Every measured point keeps its order, bends come in between, nothing runs back.
  const moved = [], bends = [], laid = layLine(measured, (p, old) => moved.push([p, old]), (p, a, b, share) => bends.push([p, a, b, share]));
  assert.equal(laid.length, measured.length + bends.length);
  assert.deepEqual(plain(moved.map(([, old]) => measured.indexOf(old))), measured.map((_, i) => i));
  assert.ok(laid.every(p => snap(p).offset < .1), 'Punkt neben dem Weg');
  assert.ok(Math.abs(lengthOf(laid, distance) / lengthOf(steps, distance) - 1) < .03, 'Länge ' + lengthOf(laid, distance));
  assert.ok(bends.every(([p, a, b, share]) => share > 0 && share < 1 && measured.indexOf(b) === measured.indexOf(a) + 1));
  // What was drawn beside it decides where the recording begins, but is not laid itself.
  {
    const own=measured.slice(20,60),got=[],alone=[],beside=layLine(own,(p,old)=>got.push(own.indexOf(old)),p=>alone.push(p),measured.slice(12,20),measured.slice(60,68));
    assert.deepEqual(plain(got),own.map((_,i)=>i));
    assert.equal(beside.length,own.length+alone.length);
  }
  // No sprints: round a corner that was cut, and where the line leaves the way for open country and comes back.
  {
    const paces=(from,to)=>from.map((p,i)=>i?distance(to.get(from[i-1])||from[i-1],to.get(p)||p):0),places=new Map();
    const away=measured.map((p,i)=>{const far=Math.max(0,Math.min(1,(i-60)/12,(110-i)/12))*90;return [p[0]+far/111319.49,p[1]]});
    layLine(away,(p,old)=>places.set(old,p),()=>{});
    assert.ok(places.size>40&&places.size<away.length,'Teils Weg, teils frei: '+places.size);
    const own=paces(away,new Map()),now=paces(away,places);
    assert.ok(now.every((d,i)=>d<Math.max(...own)*1.5),'Sprung '+Math.max(...now)+' statt '+Math.max(...own));
  }
  // Hours at one place must not block the page.
  {
    const long=[...measured.slice(0,30),...Array(32000).fill(measured[30]),...measured.slice(31,60)],began=Date.now();
    assert.ok(layLine(long,()=>{},()=>{}).length>=long.length);
    assert.ok(Date.now()-began<3000,'Stillstand braucht '+(Date.now()-began)+' ms');
  }
  // Standing still, and a line where there are no ways.
  assert.equal(layLine([measured[0], measured[0], measured[0], ...measured.slice(1, 30)], () => {}, () => {}).length >= 32, true);
  const wild = [[49, 11], [49.001, 11], [49.002, 11]];
  assert.deepEqual(plain(layLine(wild, () => assert.fail('verschoben'), () => assert.fail('ergänzt'))), wild);
  // Joining the way: forward, never back past the point, and never far from it.
  const east = m => [50, 11 + m / 71555], side = [50 + 6 / 111319.49, 11];
  const eased = ease([side, east(0), east(100)], 6);
  assert.ok(eased.length === 3 && distance(eased[1], east(18)) < 1.5, JSON.stringify(eased));
  assert.deepEqual(plain(ease([side, east(0), east(4)], 6)[2]), plain(east(4)));
  // A03: main roads can be followed, the motorway cannot.
  assert.ok(snap([49.5471301, 11.3435146]).offset < 1, 'St 2236 fehlt');
  assert.ok(snap([49.5672396, 11.3311467]).offset > 30, 'A 9 ist im Wegenetz');
  // Only the tiles around a point are searched. That finds the same way as searching all of them, up to 400 m away.
  const all = [...net.edges.values()].flat();
  for (let i = 0; i < 300; i++) {
    const p = [49.537 + (i * 37 % 300) / 300 * .035, 11.3 + (i * 91 % 300) / 300 * .08], kx = 111319.49 * Math.cos(p[0] * Math.PI / 180);
    const nearest = Math.min(...all.map(([a, b]) => {
      const u = (a.point[1] - p[1]) * kx, v = (a.point[0] - p[0]) * 111319.49, dx = (b.point[1] - a.point[1]) * kx, dy = (b.point[0] - a.point[0]) * 111319.49;
      const t = Math.max(0, Math.min(1, -(u * dx + v * dy) / (dx * dx + dy * dy || 1)));
      return Math.hypot(u + t * dx, v + t * dy);
    }));
    if (nearest < 400) assert.ok(Math.abs(snap(p).offset - nearest) < 1e-6, 'Einrasten bei ' + p);
  }
  assert.ok([...net.edges.get('17416/11176')].length < all.length / 10);
  // Lengths taken from the original OSM data with node IDs. They cross tile borders, bridges and tiny gaps.
  for (const [from, to, expected] of REFERENCE) {
    const found = route(snap(from), snap(to));
    assert.ok(found, 'Keine Verbindung ' + from + ' → ' + to);
    assert.ok(Math.abs(lengthOf(found, distance) - expected) <= Math.max(3, expected * .005), from + ' → ' + to + ': ' + lengthOf(found, distance));
  }
  console.log('Wege geprüft: Beispiel', Math.round(demoLength), 'm, Teststrecke', Math.round(length), 'm,', REFERENCE.length, 'Vergleichsrouten');
})().catch(e => { console.error(e); process.exit(1); });
