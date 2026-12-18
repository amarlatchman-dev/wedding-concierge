// Builds demo-concierge/data/wedding.json: a made-up couple at a made-up lakeside resort, for showing to couples.
// Every name, place and phone number here is fictional. Re-running it wipes edits made in the demo admin.
// Usage: node tools/demo-seed.mjs   (admin password: demo-admin-2027, shown on the demo on purpose)
import { writeFileSync } from 'node:fs';
import { buildPublic, toIso, randomToken } from '../js/core.js';

const PASSWORD = 'demo-admin-2027';
const P = (pts) => pts.map((p) => p.join(',')).join(' ');

// Illustrated map, 1600 x 1131 space.
const areas = [
  { id: 'grounds', kind: 'grounds', pts: P([[560, 40], [1500, 60], [1560, 120], [1560, 990], [1420, 1070], [700, 1085], [130, 1010], [60, 830], [80, 480], [300, 400], [560, 300]]) },
  { id: 'villazone', kind: 'paving', pts: P([[650, 95], [1440, 95], [1440, 405], [650, 405]]) },
  { id: 'spine', kind: 'paving', pts: P([[500, 648], [1412, 648], [1412, 672], [500, 672]]) },
  { id: 'eastroad', kind: 'paving', pts: P([[1386, 300], [1414, 300], [1414, 1040], [1386, 1040]]) },
  { id: 'orchard', kind: 'lawn-soft', pts: P([[560, 860], [1180, 860], [1180, 1050], [700, 1065], [560, 990]]) },
  { id: 'lake', kind: 'water', marker: 'jetty', label: 'Marigold Lake', pts: P([[110, 560], [260, 480], [420, 500], [480, 600], [450, 760], [340, 880], [180, 900], [100, 800]]) },
  { id: 'lakeside', kind: 'lawn', marker: 'lakeside', underPaths: true, pts: P([[500, 470], [700, 440], [780, 520], [780, 636], [520, 636], [490, 560]]) },
  { id: 'mandap', kind: 'venue-building', marker: 'mandap', circle: [630, 520, 20] },
  { id: 'durbar', kind: 'venue-building', marker: 'durbar', pts: P([[600, 700], [860, 700], [860, 830], [600, 830]]) },
  { id: 'restaurant', kind: 'building', marker: 'restaurant', pts: P([[890, 700], [1060, 700], [1060, 800], [890, 800]]) },
  { id: 'poolterrace', kind: 'lawn', marker: 'poolterrace', underPaths: true, pts: P([[920, 430], [1230, 430], [1230, 630], [920, 630]]) },
  { id: 'pool', kind: 'water', marker: 'poolterrace', label: 'Pool', pts: P([[960, 465], [1150, 465], [1150, 535], [960, 535]]) },
  { id: 'spa', kind: 'building', marker: 'spa', pts: P([[1100, 565], [1215, 565], [1215, 620], [1100, 620]]) },
  { id: 'kids', kind: 'plaza', marker: 'kids', pts: P([[1100, 700], [1240, 700], [1240, 790], [1100, 790]]) },
  { id: 'forecourt', kind: 'lawn', marker: 'forecourt', pts: P([[1180, 880], [1375, 880], [1375, 1010], [1180, 1010]]) },
  { id: 'parking', kind: 'parking', marker: 'parking', pts: P([[1428, 450], [1540, 450], [1540, 640], [1428, 640]]) },
  { id: 'reception', kind: 'building', marker: 'reception', pts: P([[1428, 700], [1540, 700], [1540, 860], [1428, 860]]) },
];

const M = (id, category, name, x, y, extra = {}) => ({ id, category, name, x, y, ...extra });
const markers = [
  M('lakeside', 'venue', 'Lakeside Lawn', 690, 590, { description: 'Open lawn on the water for up to 300 guests. Mehendi is held here.' }),
  M('mandap', 'venue', 'The Mandap', 630, 520, { description: 'The wedding mandap on the Lakeside Lawn, facing the water.' }),
  M('durbar', 'venue', 'Durbar Hall', 730, 765, { description: 'Indoor ballroom for up to 400 guests. Sangeet and the reception dinner are held here.' }),
  M('poolterrace', 'venue', 'Pool Terrace', 1040, 590, { description: 'Lawn around the pool. Haldi is held here.' }),
  M('forecourt', 'venue', 'Marigold Forecourt', 1278, 945, { description: 'The lawn inside the main gate, where the Baraat begins.' }),
  M('jetty', 'other', 'Boat Jetty', 478, 690, { description: 'Sunset boat rides from 5 pm. Ask at Reception.' }),
  M('restaurant', 'restaurant', 'Chandni Restaurant', 975, 750, { description: 'Breakfast 7 to 10:30 am every day.' }),
  M('spa', 'other', 'Spa', 1157, 592),
  M('kids', 'other', "Kids' Corner", 1170, 745, { description: 'Supervised play from 10 am to 8 pm.' }),
  M('gate', 'entrance', 'Main Gate', 1400, 1030, { description: 'Entrance from Lake Road. Cars drop off here.' }),
  M('reception', 'reception', 'Reception', 1484, 780, { description: 'Front desk, open 24 hours.' }),
  M('help', 'emergency', 'Help Desk', 1484, 820, { description: 'For anything urgent, go to Reception or call the wedding helpline.' }),
  M('parking', 'parking', 'Parking', 1484, 545),
  M('washrooms', 'restroom', 'Washrooms', 870, 650),
];
const COLS = [720, 840, 960, 1080, 1200, 1320];
const villas = {};
COLS.forEach((x, i) => { villas[i + 1] = [x, 150]; villas[i + 7] = [x, 260]; });
villas[13] = [720, 365]; villas[14] = [840, 365];
for (const [n, [x, y]] of Object.entries(villas)) markers.push(M('c' + n, 'cottage', `Villa ${n}`, x, y, { code: n, description: `Villas ${n}A–${n}D` }));

// Paths: lane A between villa rows 1 and 2, lane B under row 2, a spine along the venues, and the east road from the gate.
const N = { gate: [1400, 1030], r1: [1400, 945], r2: [1400, 660], r3: [1400, 315], ra: [1400, 205], fc: [1278, 945],
  s1: [520, 660], s2: [740, 660], s3: [900, 660], s4: [1080, 660], pb: [900, 315],
  lk: [690, 600], md: [630, 545], dh: [730, 700], rs: [975, 700], pt: [1040, 600], kz: [1170, 700], jt: [478, 690], wc: [870, 660], sp: [1157, 640] };
COLS.forEach((x) => { N['a' + x] = [x, 205]; N['b' + x] = [x, 315]; });
for (const [n, [x, y]] of Object.entries(villas)) N['k' + n] = [x, y];
const E = [['gate', 'r1', 'b'], ['r1', 'r2', 'b'], ['r2', 'r3', 'b'], ['r3', 'ra', 'w'], ['r1', 'fc', 'w'],
  ['r2', 's4', 'w'], ['s4', 's3', 'w'], ['s3', 'wc', 'w'], ['wc', 's2', 'w'], ['s2', 's1', 'w'], ['s1', 'jt', 'w'], ['s2', 'lk', 'w'], ['lk', 'md', 'w'], ['s2', 'dh', 'w'],
  ['s3', 'rs', 'w'], ['s4', 'pt', 'w'], ['s4', 'sp', 'w'], ['sp', 'kz', 'w'], ['s3', 'pb', 'w'], ['ra', 'a1320', 'w'], ['r3', 'b1320', 'w'],
  ['b840', 'pb', 'w'], ['pb', 'b960', 'w']];
for (let i = 0; i < COLS.length - 1; i++) { const [x, y] = [COLS[i], COLS[i + 1]]; if (x !== 840) E.push(['b' + x, 'b' + y, 'w']); E.push(['a' + x, 'a' + y, 'w']); }
COLS.forEach((x, i) => { E.push(['k' + (i + 1), 'a' + x, 'w'], ['k' + (i + 7), 'a' + x, 'w'], ['k' + (i + 7), 'b' + x, 'w']); });
E.push(['k13', 'b720', 'w'], ['k14', 'b840', 'w'], ['k13', 'lk', 'w'], ['k14', 'wc', 'w']);
const graph = { nodes: Object.entries(N).map(([id, [x, y]]) => ({ id, x, y })),
  edges: E.map(([a, b, t], i) => ({ id: 'e' + i, a, b, type: { w: 'walk', b: 'both' }[t], restricted: false })) };

const ev = (id, name, date, start, end, venue, description, theme, extra = {}) =>
  ({ id, name, start: toIso(date, start), end: end ? toIso(date, end) : null, venue, description, published: true, theme, ...extra });
const events = [
  ev('haldi', 'Haldi', '2027-02-12', '10:30', '13:00', 'poolterrace', 'Turmeric, flowers and a lot of laughter, followed by lunch by the pool.', 'haldi', { dress: 'Yellow, and clothes you don’t mind getting stained' }),
  ev('mehendi', 'Mehendi', '2027-02-12', '15:30', '18:30', 'lakeside', 'Henna artists, chai and music on the lawn as the sun sets over the lake.', 'haldi', { dress: 'Bright colours' }),
  ev('sangeet', 'Sangeet', '2027-02-12', '20:00', null, 'durbar', 'Performances from both families, then the dance floor opens. Dinner is served.', 'sangeet', { dress: 'Festive and sparkly' }),
  ev('baraat', 'Baraat', '2027-02-13', '09:30', '10:30', 'forecourt', 'Julian arrives with the dhol. Meet at the forecourt and dance him to the mandap.', 'wedding'),
  ev('wedding', 'Wedding Ceremony', '2027-02-13', '10:30', '13:00', 'mandap', 'Jaimala and pheras at the lakeside mandap, followed by lunch on the lawn.', 'wedding', { dress: 'Traditional formal' }),
  ev('reception', 'Reception Dinner', '2027-02-13', '19:30', null, 'durbar', 'Speeches, the first dance and dinner to close the weekend.', 'welcome', { dress: 'Evening formal' }),
];

const families = [['Mehra Family', 'Ravi Mehra', '1A', 'Bride side', 4], ['Kapoor Family', 'Dev Kapoor', '1B', 'Bride side', 3], ['Santos Family', 'Marco Santos', '2A', 'Groom side', 4],
  ['Fernández Family', 'Rosa Fernández', '2B', 'Groom side', 3], ['Desai Family', 'Arjun Desai', '7C', 'Friends', 2], ['Nguyen Family', 'Thảo Phạm', '8D', 'Friends', 2],
  ['Okafor Family', 'Chinedu Okafor', '9A', 'Friends', 2], ['Gupta Family', 'Pushpa Gupta', '13B', 'Bride side', 3]];
const guests = families.map(([family, name, cottage, group, party]) => ({ id: randomToken(6), token: randomToken(12), family, name, cottage, group, party, phone: '' }));

const state = {
  version: 1,
  wedding: {
    couple: 'Anaya & Julian', title: "Anaya & Julian's Wedding", startDate: '2027-02-12', endDate: '2027-02-13', timezone: 'Asia/Kolkata',
    venueName: 'The Marigold Lake Resort', venueAddress: 'Lake Road (a made-up resort for this demo)',
    hosts: 'Ravi & Sunita Mehra · Marco & Elena Santos',
    blessing: 'Two families, one weekend by the lake. We can’t wait to celebrate with you.',
    welcome: 'This is a demo: the couple, the resort and every guest are made up. Pick your villa below, then try the schedule, the map and directions. Planners can try the dashboard at admin.html with the password demo-admin-2027.',
    contacts: [{ name: 'Wedding helpline (demo)', phone: '+910000000000' }], mapsQuery: '', art: false, stayLabel: 'Villa',
  },
  map: { src: 'data/map.svg', width: 1600, height: 1131, metersPerPixel: 0.3, geo: null, style: 'illustrated', original: false, areas,
    title: 'Marigold Lake', subtitle: 'RESORT · A DEMO VENUE', cartouche: [300, 150], compass: [300, 320],
    roads: [{ x: 1250, y: 1090, text: 'Lake Road  ⟶' }, { x: 1385, y: 1062, text: 'Main Gate ↑', anchor: 'end' }] },
  markers, graph, events,
  announcements: [
    { id: 'a1', title: 'Welcome to Marigold Lake!', body: 'Collect your welcome bag at Reception. Breakfast is at Chandni from 7 am.', audience: { type: 'all' }, kind: 'general', published: true, createdAt: '2027-02-11T06:00:00.000Z' },
    { id: 'a2', title: 'Boat rides at sunset', body: 'Short boat rides leave the jetty from 5 pm on Friday. Sign up at Reception.', audience: { type: 'all' }, kind: 'general', published: true, createdAt: '2027-02-11T07:00:00.000Z' },
  ],
  guests, secrets: {},
};

writeFileSync(new URL('../demo-concierge/data/wedding.json', import.meta.url), JSON.stringify(await buildPublic(state, PASSWORD)));
console.log(`demo: ${markers.length} places, ${graph.edges.length} paths, ${events.length} events, ${guests.length} guests`);
