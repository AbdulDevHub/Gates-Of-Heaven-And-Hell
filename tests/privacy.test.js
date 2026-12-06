// Fails if any committed text file contains an unsafe or personal word. It
// protects every contributor from accidentally sharing their own private rule
// list, notes or browsing in code, tests or docs (the repo is public). Words are stored only as SHA-256 hashes; to guard a new word,
// add its hash (node -e "console.log(require('crypto').createHash('sha256').update('word').digest('hex'))").
// Images aren't checked: see the screenshot rule in AGENTS.md.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const BANNED = new Set([
  '102626eace2d12939928583069428230227ca3b4ac67e622d0cec1ee9bd6e5b9',
  '110e53f01476b1946b6202e98d5e4bcd675efec1db53642819f0d8d60cf1cdb8',
  '11a5e595c276f3784d6146a2fda84af34d6cde5005d1edf46878e7b7a224ae6a',
  '204f1fa1226da5ae4c102929565a31ddca1a0dc8f518012929d5cfd9cfeabbcc',
  '2e66065e4b5a707ff8bcd9bc1a97bb2511192cf08c3fb80c1989f984152afcb7',
  '3e26f0e57d8749feecad7dd4eed17be583eb3b1fc6ac9384cca89903e21f84ae',
  '490d01f34d76ed6f501a6cd9f298be6aace62dd1cfdbf8065948f1e61079c954',
  '4b17dcf4f097f8bfeb6a3955a73ca7af362cebed87a40d653d505010da7bc673',
  '4d9128c239659d26be113a172390894cde5f0718d2eec4e2186673b0e775f4e4',
  '630d11e4dc988067ef5e5f5867340ae1dc6d65568ddda5805f0c64312be18a70',
  '6577be77529947bf04c41fca275a6405b66698659cbb7889c0b5f97ecded21b0',
  '687b447cee878b1f4e6c655ed606a593229bc7351b43daef7297b798aaa2ba88',
  '6a1434eef95646478ac638c61e8ffdc1d3aa77addafeba7490761026fb83b956',
  '6ccffa4977d4246ed9de8ad27693e9802b50d105aae43730d06f1dc840ca6df5',
  '796ee3d0b91c9715472cb5f982ee27c51fedfe5c6dd77502d1d82d423d9436b6',
  '7e85c676fd97d370e2309003a5681bc4388306979b7db04c37c6fb0672891b6a',
  '825b60bfdc4e08e7550ab5145b3b8666f94e2b8dd0d91e078cdb162226cd1b41',
  '84c69b9a88efeb2200ee15cc1ae52ca70061639da0d50a9fff2c22f43c1bb0e7',
  '8c5c04391361cbf4afd74c5ed8101ea4af881c4ee3b3df1d5b3716a19b1a834d',
  '8df3702bfbe1817b4f4e486b453caa63c0ab39634639eef274b46b9ab33f4056',
  '93b7654e3f152cf5528f13e63bc64aad723728d30e11d71839de5c612e071a76',
  '98d44e13f455d916674d38424d39e1cb01b2a9132aacbb7b97a6f8bb7feb2544',
  'a3686065149555674b1b7a7d39e00f15d2f831a62b6a33d12f3a14b87c8d0c88',
  'a84dee6258e6f990d2d9dff3f662507b787c4b36ab7d8f6843affa6a0374ed13',
  'b5d9c4172f29c5b797383a1012d3cbb843430c0c22f013423c644a55622f5c0d',
  'ba112167a005be711ba0f7e2e2b8fad7ccf3be853747d5ea0770a34e6bf33912',
  'c6603565c5159fbe846a53e991829d452a1546d41150c0d3c73ddbd7f476ee0d',
  'cb5ae32cbd84a47c77ab4a8e63d9cb3fc416db92cd4cb02d32e05c8aed267aa3',
  'cd2eb0837c9b4c962c22d2ff8b5441b7b45805887f051d39bf133b583baf6860',
  'd46302c0388a04f542f3b353870ac1c2a54595aa03bb2693872c4d82353ef7d5',
  'd516dbecbf6a8cb4d28185bdd60f8faf9c0ceb8e8eabfb987206795e87281310',
  'd92f4cf1e2d7e8129d7536dda13e3b1898da728ee64e2f9566cb7c86619bbda5',
  'db39009fdacb951e965a64b8e46960134c153a6fb4a38dad59f4b5ec9c05a597',
  'dcd2ee35085fdfb0dc8cd7a468dea4bed0cd11a036a3e8ad6fca4ecaf34b8b99',
  'e50f220c55592c8eb9cb119dfb5d5c2b613e4e95ef06e4d423898f4e6c6862d0',
  'e9ca853fe88ecec44d0be45d71bcefc655267103880e26352a239d8a08c716a5'
]);

const ROOT = path.join(__dirname, '..');
const SKIP_DIRS = new Set(['.git', 'node_modules', '_metadata']);
const SKIP_FILE = /^bookOfLinks.*\.jsonc$/; // gitignored personal rule lists
const TEXT = /\.(js|json|jsonc|html|css|md|txt|svg|yml|yaml)$/i;

function* files(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory()) { if (!SKIP_DIRS.has(e.name)) yield* files(path.join(dir, e.name)); }
    else if (TEXT.test(e.name) && !SKIP_FILE.test(e.name)) yield path.join(dir, e.name);
  }
}

const hash = (w) => crypto.createHash('sha256').update(w).digest('hex');

test('no unsafe or personal words in any text file', () => {
  const hits = [];
  for (const f of files(ROOT)) {
    const words = new Set(fs.readFileSync(f, 'utf8').toLowerCase().split(/[^a-z0-9]+/));
    for (const w of words) if (w && BANNED.has(hash(w))) hits.push(`${path.relative(ROOT, f)} (word hash ${hash(w).slice(0, 12)})`);
  }
  assert.deepEqual(hits, [], 'Replace these with neutral examples');
});
