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
  ['tankernow', 'gold', '*won* Buildathon 02 with [TankerNow]. it books water tankers.'],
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
    s.write('Ali Hussain', L - 4, phone ? 78 : 152, phone ? 45 : 74, ink.hot, { line: phone ? 6.4 : 9.5, s: 8, m: 1 });
    s.doodle('heart', phone ? 352 : 598, phone ? 34 : 88, phone ? 0.15 : 0.2, ink.hot, { line: phone ? 3.4 : 4 });
    const y = c.say(ABOUT, L, phone ? 122 : 208, { size: phone ? 21 : 25, width: phone ? 340 : 530, fill: ink.text });
    c.say('[alihussain.codes]', L, y + (phone ? 42 : 46), { size: phone ? 22 : 25 });
    // Billo, sitting on a line, looking at whoever is there.
    const [x, g, k] = phone ? [280, 334, 0.8] : [690, 319, 1.12], end = phone ? 352 : 346;
    s.line(phone ? [[176, g + 2], [250, g - 1], [320, g + 2], [372, g]] : [[508, g + 3], [620, g - 1], [730, g + 4], [830, g]], ink.dim, 4);
    c.live('bi', x - 90, g - 240 * k, Math.min(c.W, x + 160 * k), g + 8, (q, f, dy) => q.draw(K.sit(K.coat('billo', c.day), f === 2 ? 'shut' : 'open', { tail: f === 1 ? 3 : 0 }), x, g - K.FEET.sit * k + dy, { k }));
    return { pieces: [{ name: 'top', title: `Ali Hussain. ${ABOUT} alihussain.codes`, y0: 0, y1: end }], torn: { top: true } };
  });
}

// Little drawings in the margin, around 0,0 and about 100px across.
const DRAWINGS = {
  'cyber-loop': ({ s, ink }, x, y, k) => {
    const g = [[-36, -18], [24, -40], [36, 18], [-18, 38]].map(([a, b]) => [x + a * k, y + b * k]);
    s.draw([[0, 1], [1, 2], [2, 3], [3, 0], [0, 2]].map(([a, b]) => S([g[a], g[b]], ink.dim, 3)));
    g.forEach(([a, b], i) => { const c = i === 1 ? ink.gold : ink.hot; s.draw([...scribble(oval(a, b, 9, 9), 3.4, 0.7, c, 4, 1), S(oval(a, b, 9.5, 9.5), c, 3)]); });
  },
  portfolio: ({ s, ink }, x, y, k) => {
    const at = l => l.map(([a, b]) => [x + a * k, y + b * k]), body = at([[-42, 2], [34, -52], [48, -32], [-28, 22]]);
    s.draw([...scribble(body, 5, 0.2, ink.hot, 5.5, 1), S([...body, body[0]], ink.pale, 3), S(at([[-42, 2], [-60, 25], [-28, 22]]), ink.pale, 3), S(at([[-18, -14], [-5, 5]]), ink.pale, 2.6)]);
    s.line(at([[-60, 26], [-32, 46], [8, 30], [34, 52], [70, 36]]), ink.gold, 5);
  },
  ishara: ({ s, ink }, x, y, k) => {
    const at = l => l.map(([a, b]) => [x + a * k, y + b * k]), ph = at([[-22, -40], [22, -44], [27, 38], [-18, 42]]);
    s.draw([...scribble(ph, 5, -0.5, ink.shade, 5, 3), S([...ph, ph[0]], ink.pink, 4), S(at([[-6, 30], [12, 28]]), ink.pink, 3), ...[[[38, -24], [46, -4], [40, 18]], [[52, -34], [63, -4], [54, 28]], [[-35, -20], [-42, 0], [-34, 20]]].map(w => S(curve(at(w)), ink.gold, 3.4))]);
  },
};

function made() {
  stretch(23, c => {
    const { ink, phone, L, R } = c, pieces = [];
    heading(c, 'stuff i made', phone ? 54 : 62);
    let y = phone ? 74 : 86;
    pieces.push({ name: 'made', title: 'Stuff I made', y0: 0, y1: y });
    PROJECTS.forEach(([id, name, what], i) => {
      const right = i % 2, y0 = y, x = phone ? (right ? L : 112) : right ? L + 10 : 206, w = phone ? 254 : 480;
      c.s.from(id);
      c.say(`[${name}]`, x, y + (phone ? 24 : 32), { size: phone ? 23 : 28 });
      const end = c.say(what, x, y + (phone ? 52 : 66), { width: w });
      y = Math.round(end + (phone ? 26 : 34));
      DRAWINGS[id](c, phone ? (right ? R - 34 : 58) : right ? 690 : 120, (y0 + y) / 2 - 2, phone ? (right ? 0.7 : 0.62) : 1);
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
    if (!phone) s.draw(K.sit(K.coat('milk', c.day), 'happy'), 752, y - 24 - 119 * 0.8, { k: 0.8, flip: true });
    pieces.at(-1).y1 = y + 8;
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
    s.draw(K.sit(K.coat('ginger', c.day), 'open'), x, g - 119 * k, { k });
    // And Billo, done for the day.
    const zx = phone ? 278 : 690, zg = g + 3, bottom = zg + 34;
    s.line(phone ? [[20, g + 3], [120, g], [250, g + 5], [372, g + 2]] : [[36, g + 3], [220, g], [430, g + 5], [640, g + 1], [812, g + 5]], ink.dim, 4.5);
    s.draw(K.sleep(K.coat('billo', c.day)), zx, zg - 57 * zk, { k: zk });
    s.write('z', zx - 92 * zk, zg - 66 * zk, 11, ink.pale, { line: 2.8 }); s.write('z', zx - 107 * zk, zg - 78 * zk, 15, ink.pale, { line: 3.2 }); s.write('Z', zx - 126 * zk, zg - 92 * zk, 19, ink.pale, { line: 3.6 });
    return { pieces: [{ name: 'rest', title: `${TOOLS} ${plain(numbers)} Today's quote: "${quote}" ${who}.`, y0: 0, y1: Math.round(bottom) }], torn: { bottom: true } };
  });
}

module.exports = { QUOTES, top, made, wins, end, heading };
