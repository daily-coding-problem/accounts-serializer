// Rebuilds ../banner.png and ../banner.gif from a fresh run of the script. See README.md.
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const puppeteer = require('puppeteer-core');

const ROOT = path.join(__dirname, '../..');
const OUT = path.join(__dirname, 'out');
const W = 1600;
const H = 800;

// Made-up accounts on a reserved domain, with one list of secrets for each account.
const EMAILS = ['ada@example.com', 'alan@example.com'];
const PASSWORDS = ['made-up-password-1', 'made-up-password-2'];
const PROVIDERS = ['basic', 'google'];
const SECRETS = [
  ['google:MADEUPSECRETONE', 'chatgpt:MADEUPSECRETTWO'],
  ['google:MADEUPSECRETSIX', 'chatgpt:MADEUPSECRETTEN'],
];
const HIDDEN = [...PASSWORDS, ...SECRETS.flat().map((s) => s.split(':')[1])];
const DOTS = '••••••••';

function run() {
  // An empty environment keeps a real TEST_ACCOUNTS in the caller's shell out of the picture.
  const out = execFileSync(
    process.env.PYTHON || 'python3',
    ['accounts_serializer.py', '--emails', ...EMAILS, '--passwords', ...PASSWORDS,
      '--providers', ...PROVIDERS, ...SECRETS.flatMap((own) => ['--secrets', ...own])],
    { cwd: ROOT, env: { PATH: process.env.PATH }, encoding: 'utf8' },
  ).trimEnd().split('\n');
  const start = out.indexOf('New data:') + 1;
  const end = out.indexOf('Base64 Encoded Serialized Data:') - 1;
  const encoded = out[out.length - 1];
  return { json: out.slice(start, end), encoded };
}

// Base64 is readable, so only the characters that encode bytes before the first password are shown.
function safePrefix(encoded) {
  const bytes = Buffer.from(encoded, 'base64');
  const found = HIDDEN.map((v) => bytes.indexOf(v));
  // A value that cannot be located means the encoding changed, so no prefix is known to be safe.
  if (found.includes(-1)) throw new Error('cannot locate every password and secret in the encoded value');
  const first = Math.min(...found);
  return encoded.slice(0, Math.floor(first / 3) * 4);
}

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function jsonLine(line, mark) {
  let text = line;
  for (const value of HIDDEN) text = text.split(`"${value}"`).join(`"${DOTS}"`);
  text = esc(text).replace(/"[^"]*"(:?)/g, (m, colon) => `<span class="${colon ? 'hi' : 'or'}">${m.slice(0, m.length - colon.length)}</span>${colon}`);
  return mark && mark(line) ? `<span class="lit">${text}</span>` : text;
}

function items({ json, encoded }) {
  const bar = '<b>$</b> python accounts_serializer.py --emails … --passwords …';
  return [
    {
      label: 'Several accounts',
      caption: 'Adds every account you pass in one run',
      bar,
      lines: json.map((l) => jsonLine(l, (x) => EMAILS.some((e) => x.includes(e)))),
    },
    {
      label: 'Two sign-in types',
      caption: 'Records how each account signs in',
      bar,
      lines: json.map((l) => jsonLine(l, (x) => x.includes('"provider"'))),
    },
    {
      label: 'One encoded value',
      caption: 'Packs them into one value for TEST_ACCOUNTS',
      bar,
      encoded: true,
      lines: ['Base64 Encoded Serialized Data:', `<span class="or">${safePrefix(encoded)}</span><span class="dim">${'•'.repeat(encoded.length - safePrefix(encoded).length)}</span>`],
    },
  ];
}

const font = (file) => `file://${encodeURI(path.join(path.dirname(require.resolve('@fontsource-variable/geist-mono/package.json')), '..', file))}`;

const css = `
@font-face{font-family:LibreFranklin;src:url(file://${encodeURI(path.join(__dirname, 'LibreFranklin.ttf'))});font-weight:100 900}
@font-face{font-family:GM;src:url(${font('geist-mono/files/geist-mono-latin-wght-normal.woff2')});font-weight:100 900}
*{box-sizing:border-box;margin:0;padding:0}
body{width:${W}px;height:${H}px;background:#FFCDB8;color:#17121F;font-family:LibreFranklin;overflow:hidden;position:relative;-webkit-font-smoothing:antialiased}
.box{position:absolute;inset:0;border:4px solid #17121F}
.left{position:absolute;left:56px;top:48px;width:392px;bottom:108px}
.org{display:flex;align-items:center;gap:20px;font-size:22px;font-weight:500}
.org img{width:58px;height:58px;display:block;margin:-7px}
.name{font-size:56px;font-weight:800;letter-spacing:-.035em;line-height:1.08;margin-top:22px}
.sub{font-size:26px;line-height:1.25;color:#17121F;margin-top:12px;text-wrap:balance}
.rule{height:4px;background:#17121F;margin:22px 0 18px}
.item{height:62px;display:flex;align-items:center;font-size:31px;font-weight:500;color:#17121F;padding-left:20px;margin-left:-4px}
.item.on{background:#5145DD;color:#fff;font-weight:700;box-shadow:inset 0 0 0 4px #17121F}
.win{position:absolute;left:484px;top:40px;width:1076px;height:644px;overflow:hidden;background:#17121F}
.bar{height:60px;display:flex;align-items:center;padding:0 28px;font:500 23px GM;border-bottom:2px solid #3B3366;color:#fff;white-space:pre}
.bar b{color:#A79FF8;font-weight:600}
.mono{padding:16px 24px;font:400 21.8px/29px GM;white-space:pre-wrap;overflow-wrap:anywhere;color:#EDEAFB}
.mono.encoded{line-height:35px;padding-top:22px}
.dim{color:#9A93BE}.hi{color:#A79FF8}.or{color:#F0A37E}
.lit{display:inline-block;width:100%;background:#3B3366}
.entry{position:absolute;left:56px;bottom:48px;display:flex}
.entry i{width:46px;height:46px;margin:0 -4px 0 0;border:4px solid #17121F;background:#fff;font:800 29px/38px LibreFranklin;text-align:center}
.entry i:last-child{background:linear-gradient(#fff,#fff) 50% 78%/52% 4px no-repeat #5145DD}
.cap{position:absolute;left:484px;width:1076px;top:706px;text-align:center;font-size:31px;font-weight:500;letter-spacing:-.005em}
`;

function html(all, i, shown) {
  const item = all[i];
  const lines = item.lines.slice(0, Math.ceil(item.lines.length * shown)).join('\n');
  return `<!doctype html><meta charset=utf8><style>${css}</style><div class="box"></div>
<div class="left"><div class="org"><img src="../avatar.png">Daily Coding Problem</div><div class="name">Accounts<br>Serializer</div><div class="sub">Test accounts packed into one value</div><div class="rule"></div>${all.map((x, j) => `<div class="item${j === i ? ' on' : ''}">${x.label}</div>`).join('')}</div><div class="entry"><i>A</i><i>C</i><i>C</i><i>O</i><i>U</i><i>N</i><i>T</i><i></i></div>
<div class="win"><div class="bar">${item.bar}</div><div class="mono${item.encoded ? ' encoded' : ''}">${lines}</div></div>
<div class="cap">${item.caption}</div>`;
}

(async () => {
  const output = run();
  const all = items(output);
  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(OUT);
  const browser = await puppeteer.launch({
    ...(process.env.CHROME ? { executablePath: process.env.CHROME } : { channel: 'chrome' }),
    args: ['--hide-scrollbars', '--allow-file-access-from-files'],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: W, height: H, deviceScaleFactor: 1 });
  const shot = async (i, shown, file) => {
    const source = html(all, i, shown);
    if (HIDDEN.some((v) => source.includes(v))) throw new Error('a password or secret reached the page');
    const tmp = path.join(OUT, 'page.html');
    fs.writeFileSync(tmp, source);
    await page.goto(`file://${encodeURI(tmp)}`, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    const faults = await page.evaluate(() => {
      const found = [];
      const bottom = (s) => document.querySelector(s).getBoundingClientRect().bottom;
      if ([...document.querySelectorAll('.bar, .item')].some((e) => e.scrollWidth > e.clientWidth)) found.push('text overflows');
      if (bottom('.mono') > bottom('.win')) found.push('window text is cut off');
      if (document.querySelector('.cap').scrollHeight > 60) found.push('caption wraps');
      return found;
    });
    if (faults.length) throw new Error(`item ${i}: ${faults.join(', ')}`);
    await page.screenshot({ path: file });
  };

  await shot(0, 1, path.join(__dirname, '../banner.png'));
  // [share of the lines shown, seconds held]
  const steps = [[[0.3, 0.35], [0.65, 0.35], [1, 2.4]], [[1, 2.6]], [[0.5, 0.4], [1, 2.6]]];
  let list = '';
  let n = 0;
  let last;
  for (const [i, itemSteps] of steps.entries()) {
    for (const [shown, seconds] of itemSteps) {
      last = `${String(n++).padStart(2, '0')}.png`;
      await shot(i, shown, path.join(OUT, last));
      list += `file '${last}'\nduration ${seconds}\n`;
    }
  }
  fs.writeFileSync(path.join(OUT, 'list.txt'), `${list}file '${last}'\n`);
  await browser.close();
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'concat', '-i', path.join(OUT, 'list.txt'), '-vf',
    'fps=10,split[a][b];[a]palettegen=max_colors=96:stats_mode=diff[p];[b][p]paletteuse=dither=none:diff_mode=rectangle',
    path.join(__dirname, '../banner.gif')], { stdio: 'inherit' });
  console.log('wrote brand/banner.png and brand/banner.gif');
})().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
