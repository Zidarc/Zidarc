// The page around Billo: who Ali is, what he made, the hackathons, and the last lines at the bottom.
// The words are all here. Edit them freely: [square brackets] make a link, *stars* make a word stand out.
const { stretch, curve, oval, scribble, measure } = require('./paper');
const K = require('./kitties');

const ABOUT = "Backend & systems, CS '29 at FAST NUCES, Karachi. I build things that don't fall over.";
const PROJECTS = [
  ['cyber-loop', 'Cyber-Loop', "a puzzle game for teams, made for DevDay'26. everyone races through graph puzzles on the same live leaderboard."],
  ['portfolio', 'Portfolio', 'my site, drawn in crayon. write a question on the sketchpad and it reads your handwriting and answers.'],
  ['ishara', 'Ishara', 'helps blind and low-vision students get around campus. your phone spots what is in the way, then warns you with sound and vibration.'],
];
const WINS = [
  ['tankernow', 'gold', '*won* the Designers Hackathon, Road to DevFest, with [TankerNow]. it books water tankers.'],
  ['tiny-fast', 'gold', "*won* Coders Cup '26 with [Tiny Fast], our campus as a tiny floating world."],
  ['coastlens', 'pale', '*runner-up* at NASA Space Apps Karachi with [CoastLens].'],
];
const TOOLS = "i write C, C++, TypeScript, JavaScript and Python, mostly on Fedora. right now i'm making a real-time collaborative workspace. it runs on chai, like me.";
// One a day.
const QUOTES = [
  ['Talk is cheap. Show me the code.', 'Linus Torvalds'],
  ['First, solve the problem. Then, write the code.', 'John Johnson'],
  ['Simplicity is prerequisite for reliability.', 'Edsger W. Dijkstra'],
  ['Make it work, make it right, make it fast.', 'Kent Beck'],
  ['Premature optimization is the root of all evil.', 'Donald Knuth'],
  ['Any fool can write code that a computer can understand. Good programmers write code that humans can understand.', 'Martin Fowler'],
  ['Deleted code is debugged code.', 'Jeff Sickel'],
  ['Programs must be written for people to read, and only incidentally for machines to execute.', 'Harold Abelson'],
  ['It works on my machine.', 'every developer, ever'],
  ['Weeks of coding can save you hours of planning.', 'ancient proverb'],
  ['There is no place like 127.0.0.1', 'sysadmin wisdom'],
  ['The best code is the code that ships.', 'Ali Hussain'],
  ['A lesson without pain is meaningless.', 'Edward Elric, Fullmetal Alchemist'],
  ['Whatever happens, happens.', 'Spike Spiegel, Cowboy Bebop'],
  ['You should enjoy the little detours to the fullest.', 'Ging Freecss, Hunter x Hunter'],
  ["If you don't take risks, you can't create a future.", 'Monkey D. Luffy, One Piece'],
  ['El Psy Kongroo.', 'Okabe Rintaro, Steins;Gate'],
  ['Plus Ultra!', 'All Might, My Hero Academia'],
  ["I'm not gonna run away, I never go back on my word!", 'Naruto Uzumaki, Naruto'],
  ['Push through the pain. Giving up hurts more.', 'Vegeta, Dragon Ball Z'],
  ["People's dreams... never end!", 'Marshall D. Teach, One Piece'],
  ['If you win, you live. If you lose, you die. Fight!', 'Eren Yeager, Attack on Titan'],
  ['meow.', 'Billo, resident cat'],
];

const plain = s => s.replace(/[[\]*]/g, '');
const S = (pts, c, w, m) => ({ pts, c, w, m });
const heading = (c, words, y, colour = 'pink', cap = c.phone ? 25 : 30) => c.s.write(words, c.L - 4, y, cap, c.ink[colour], { line: 1 + cap * 0.135, wordSpacing: 0.85 });

function top() {
  stretch(11, c => {
    const { s, ink, phone, L } = c;
    // The name writes itself when the page opens, and the heart beats.
    c.move('nm', 0, phone ? 100 : 180, '.nm{--beat:1;animation:nm 2.2s cubic-bezier(.35,.1,.45,1) .2s backwards}@keyframes nm{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 0 0 0)}}', q => q.write('Ali Hussain', L - 4, phone ? 78 : 152, phone ? 45 : 74, ink.hot, { line: phone ? 6.4 : 9.5, s: 8, m: 1 }));
    const [hx, hy] = phone ? [352, 34] : [598, 88];
    c.move('hb', 0, hy + 40, '.hb{animation:hb 1.5s ease-in-out infinite}@keyframes hb{0%,45%,100%{transform:none}15%{transform:scale(1.22)}30%{transform:scale(1.02)}38%{transform:scale(1.14)}}', q => q.doodle('heart', hx, hy, phone ? 0.15 : 0.2, ink.hot, { line: phone ? 3.4 : 4 }), { at: [hx, hy] });
    const y = c.say(ABOUT, L, phone ? 122 : 208, { size: phone ? 21 : 25, width: phone ? 340 : 530, fill: ink.text });
    c.say('[alihussain.codes]', L, y + (phone ? 42 : 46), { size: phone ? 22 : 25 });
    // Billo, sitting on a line, looking at whoever is there.
    const [x, g, k] = phone ? [280, 334, 0.8] : [690, 319, 1.12], end = phone ? 352 : 346;
    s.line(phone ? [[176, g + 2], [250, g - 1], [320, g + 2], [372, g]] : [[508, g + 3], [620, g - 1], [730, g + 4], [830, g]], ink.dim, 4);
K.live(c, 'bi', 'sit', K.coat('billo', c.day), x, g, k, { wait: 1 });
    return { pieces: [{ name: 'top', title: `Ali Hussain. ${ABOUT} alihussain.codes`, y0: 0, y1: end }], torn: { top: true } };
  });
}

// Little drawings in the margin, around x, y and about 100px across. Each does a small version of what the project does.
const round = v => +v.toFixed(1);
const DRAWINGS = {
  // A runner goes round the graph.
  'cyber-loop': (c, x, y, k) => {
    const { s, ink } = c, g = [[-36, -18], [24, -40], [36, 18], [-18, 38]].map(([a, b]) => [x + a * k, y + b * k]);
    s.draw([[0, 1], [1, 2], [2, 3], [3, 0], [0, 2]].map(([a, b]) => S([g[a], g[b]], ink.dim, 3)));
    g.forEach(([a, b], i) => { const col = i === 1 ? ink.gold : ink.hot; s.draw([...scribble(oval(a, b, 9, 9), 3.4, 0.7, col, 4, 1), S(oval(a, b, 9.5, 9.5), col, 3)]); });
    const at = i => `transform:translate(${round(g[i][0] - g[0][0])}px,${round(g[i][1] - g[0][1])}px)`;
    c.move('rn', Math.floor(y - 60 * k), Math.ceil(y + 60 * k), `.rn{--beat:1;animation:rn 6s ease-in-out infinite}@keyframes rn{0%,6%{${at(0)}}22%,28%{${at(1)}}44%,50%{${at(2)}}66%,72%{${at(3)}}92%,100%{${at(0)}}}`, (q, dy) => q.draw([...scribble(oval(g[0][0], g[0][1] + dy, 6, 6), 2.6, 0.4, ink.text, 4, 0), S(oval(g[0][0], g[0][1] + dy, 6.5, 6.5), ink.text, 2.6)]));
  },
  // A crayon draws a line.
  portfolio: (c, x, y, k) => {
    const { ink } = c, put = (dy, l) => l.map(([a, b]) => [x + a * k, y + b * k + dy]), y0 = Math.floor(y - 66 * k), y1 = Math.ceil(y + 66 * k), path = [[-60, 26], [-38, 43], [-14, 29], [6, 45], [22, 34]];
    c.move('ln', y0, y1, '.ln{--beat:1;animation:ln 7s linear infinite}@keyframes ln{0%{clip-path:inset(-9px 100% -9px 0);opacity:1}40%,80%{clip-path:inset(-9px 0 -9px 0);opacity:1}90%,99%{clip-path:inset(-9px 0 -9px 0);opacity:0}100%{clip-path:inset(-9px 100% -9px 0);opacity:0}}', (q, dy) => q.line(put(dy, path), ink.gold, 5));
    const along = path.map(([a, b], i) => `${i * 10}%{transform:translate(${round((a + 60) * k)}px,${round((b - 26) * k)}px)}`).join('');
    c.move('cr', y0, y1, `.cr{--beat:1;animation:cr 7s linear infinite}@keyframes cr{${along}78%{transform:translate(${round(82 * k)}px,${round(8 * k)}px)}96%,100%{transform:none}}`, (q, dy) => {
      const body = put(dy, [[-42, 2], [34, -52], [48, -32], [-28, 22]]);
      q.draw([...scribble(body, 5, 0.2, ink.hot, 5.5, 1), S([...body, body[0]], ink.pale, 3), S(put(dy, [[-42, 2], [-60, 25], [-28, 22]]), ink.pale, 3), S(put(dy, [[-18, -14], [-5, 5]]), ink.pale, 2.6)]);
    });
  },
  // The phone buzzes, and the warning goes out.
  ishara: (c, x, y, k) => {
    const { ink } = c, put = (dy, l) => l.map(([a, b]) => [x + a * k, y + b * k + dy]), y0 = Math.floor(y - 60 * k), y1 = Math.ceil(y + 60 * k);
    c.move('ph', y0, y1, '.ph{--beat:1;animation:ph 3.2s linear infinite}@keyframes ph{0%,20%,100%{transform:none}3%,9%,15%{transform:rotate(-2.5deg)}6%,12%,18%{transform:rotate(2.5deg)}}', (q, dy) => { const ph = put(dy, [[-22, -40], [22, -44], [27, 38], [-18, 42]]); q.draw([...scribble(ph, 5, -0.5, ink.shade, 5, 3), S([...ph, ph[0]], ink.pink, 4), S(put(dy, [[-6, 30], [12, 28]]), ink.pink, 3)]); }, { at: [x, y] });
    const wave = (id, from, lines) => c.move(id, y0, y1, `.${id}{animation:${id} 3.2s ease-in-out infinite}@keyframes ${id}{0%,${from}%{opacity:.12}${from + 10}%,${from + 34}%{opacity:1}${from + 60}%,100%{opacity:.12}}`, (q, dy) => q.draw(lines.map(w => S(curve(put(dy, w)), ink.gold, 3.4))));
    wave('wa', 2, [[[38, -24], [46, -4], [40, 18]], [[-35, -20], [-42, 0], [-34, 20]]]); wave('wb', 16, [[[52, -34], [63, -4], [54, 28]]]);
  },
};

function made() {
  stretch(23, c => {
    const { ink, phone, L, R } = c, pieces = [];
    heading(c, 'stuff i made', phone ? 54 : 62);
    let y = phone ? 74 : 86;
    pieces.push({ name: 'made', title: 'Stuff I made', y0: 0, y1: y });
    PROJECTS.forEach(([id, name, what], i) => {
      const right = i % 2, y0 = y, x = phone ? (right ? L : 112) : right ? L + 10 : 206, w = phone ? (right ? 228 : 254) : 480;
      c.s.from(id);
      c.say(`[${name}]`, x, y + (phone ? 24 : 32), { size: phone ? 23 : 28 });
      const end = c.say(what, x, y + (phone ? 52 : 66), { width: w });
      y = Math.round(end + (phone ? 26 : 34));
      DRAWINGS[id](c, phone ? (right ? 302 : 58) : right ? 680 : 120, (y0 + y) / 2 - 2, phone ? 0.62 : 1);
      pieces.push({ name: id, title: `${name}: ${what}`, y0, y1: y });
    });
    return { pieces };
  });
}

function wins() {
  stretch(37, c => {
    const { s, ink, phone, L } = c, pieces = [];
    heading(c, 'hackathons', phone ? 54 : 62, 'gold');
    let y = phone ? 74 : 84;
    pieces.push({ name: 'hackathons', title: 'Hackathons', y0: 0, y1: y });
    WINS.forEach(([id, col, what], i) => {
      const y0 = y, x = phone ? 72 : [112, 130, 108][i];
      s.from(id);
      s.doodle('crown', phone ? 42 : x - 38, y + (phone ? 18 : 22), phone ? 0.24 : 0.3, ink[col], { line: 3.4 });
      y = Math.round(c.say(what, x, y + (phone ? 24 : 30), { width: phone ? 294 : 540 }) + (phone ? 18 : 22));
      pieces.push({ name: id, title: plain(what), y0, y1: y });
    });
if (!phone) K.live(c, 'mk', 'sit', K.coat('milk', c.day), 752, y + 14, 0.8, { mood: 'happy', flip: true });
    pieces.at(-1).y1 = y + (phone ? 8 : 26);
    return { pieces };
  });
}

// stats and events come from the GitHub API (stats.js); quotes change once a day, Karachi time.
function end(stats, events, now) {
  const [quote, who] = QUOTES[Math.floor((now.getTime() + 5 * 3600000) / 86400000) % QUOTES.length];
  const last = events.find(e => /^Pushed/.test(e.did)) || events[0], lang = stats.langs[0]?.name;
  const numbers = `*${stats.commits.toLocaleString('en-US')} commits* this year${lang ? `, mostly ${lang}` : ''}.${last ? ` last thing i did: ${last.did[0].toLowerCase()}${last.did.slice(1)} ${last.what}.` : ''}`;
  stretch(53, c => {
    const { s, ink, phone, L, W } = c;
    heading(c, 'the rest', phone ? 50 : 58, 'gold');
    let y = c.say(TOOLS, L, phone ? 84 : 96, { width: phone ? 342 : 700 });
    y = c.say(numbers, L, y + (phone ? 34 : 40), { width: phone ? 342 : 700 });
    // A kitten reads out the quote of the day.
    s.from('quote');
    const x = phone ? 66 : 122, k = phone ? 0.66 : 0.92, bx = phone ? 134 : 246, size = phone ? 19 : 23, bw = Math.min(phone ? 234 : 540, Math.max(measure(`"${quote}"`, size), measure(who, size - 3)) + 44), by = y + (phone ? 40 : 46);
    const said = c.say(`"${quote}"`, bx + 18, by + 34, { size, width: bw - 36, fill: ink.text }), low = c.say(who, bx + 18, said + size * 1.35, { size: size - 3, width: bw - 36, fill: ink.faint }) + 18;
    s.draw([S(curve([[bx + 12, by], [bx + bw / 2, by - 3], [bx + bw - 10, by + 2], [bx + bw, by + 18], [bx + bw + 2, (by + low) / 2], [bx + bw - 1, low - 14], [bx + bw - 14, low], [bx + bw / 2, low + 2], [bx + 16, low], [bx, low - 14]]), ink.pink, 3.6), S([[bx, low - 14], [bx - 20, low - 6], [bx - 1, low - 32]], ink.pink, 3.6), S([[bx - 1, low - 32], [bx - 1, by + 14], [bx + 12, by]], ink.pink, 3.6)], 0, 0, { m: 1 });
    const zk = phone ? 1 : 1.1, g = Math.max(low + (phone ? 126 : 124) * zk, by + 200 * k); // room under the bubble for Billo and her z's
    K.live(c, 'gi', 'sit', K.coat('ginger', c.day), x, g, k, { wait: 2.2 });
    // And Billo, done for the day.
    const zx = phone ? 278 : 690, zg = g + 3, bottom = zg + 34;
    s.line(phone ? [[20, g + 3], [120, g], [250, g + 5], [372, g + 2]] : [[36, g + 3], [220, g], [430, g + 5], [640, g + 1], [812, g + 5]], ink.dim, 4.5);
    K.live(c, 'zb', 'sleep', K.coat('billo', c.day), zx, zg, zk);
    [['z', 92, 66, 11], ['z', 107, 78, 15], ['Z', 126, 92, 19]].forEach(([ch, dx, dy, cap], i) => {
      const id = `z${i}`, y0 = Math.floor(zg - dy * zk - 34);
      c.move(id, y0, y0 + 48, `.${id}{animation:${id} 4.5s ease-in-out ${i * 0.7}s infinite}@keyframes ${id}{0%{opacity:0;transform:translate(9px,9px)}25%,65%{opacity:1;transform:none}100%{opacity:0;transform:translate(-9px,-11px)}}`, (q, o) => q.write(ch, zx - dx * zk, zg - dy * zk + o, cap, ink.pale, { line: 2.4 + cap * 0.06 }));
    });
    return { pieces: [{ name: 'rest', title: `${TOOLS} ${plain(numbers)} Today's quote: "${quote}" ${who}.`, y0: 0, y1: Math.round(bottom) }], torn: { bottom: true } };
  });
}

module.exports = { QUOTES, top, made, wins, end, heading };
