const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let scene = 'intro', done = 0, found = 0;

/* ---- original synthesised sound ---- */
let ctx, out, bed, muted = false, step = 0;
function sound() {
  if (ctx) return;
  const A = window.AudioContext || window.webkitAudioContext;
  if (!A) return;
  ctx = new A(); out = ctx.createGain(); out.connect(ctx.destination); out.gain.value = muted ? 0 : 1;
  const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  buf.getChannelData(0).forEach((v, i, d) => d[i] = Math.random() * 2 - 1);
  noise.buf = buf;
  bed = noise(0, .0001, 700, true); // rain and cafe hush
  const song = CONFIG.music && new Audio(CONFIG.music);
  if (song) { song.loop = true; song.muted = muted; song.play().catch(() => {}); sound.song = song; }
  else setInterval(() => { if (!muted && !document.hidden && scene !== 's5') note([523,659,784,659,587,698,880,698][step++ % 8], .025); }, 700);
}
function note(f, v = .1, at = 0) {
  if (!ctx) return;
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + at;
  o.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + 1);
  o.connect(g).connect(out); o.start(t); o.stop(t + 1);
}
function noise(len, v, freq, loop) {
  if (!ctx) return;
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = noise.buf; s.loop = !!loop; f.frequency.value = freq; g.gain.value = v;
  s.connect(f).connect(g).connect(out); s.start();
  if (!loop) s.stop(ctx.currentTime + len);
  return g;
}
const bell = () => [880, 1109, 1319].forEach((f, i) => note(f, .09, i * .12));
$('#mute').onclick = () => {
  muted = !muted; sound();
  if (out) out.gain.value = muted ? 0 : 1;
  if (sound.song) sound.song.muted = muted;
  $('#mute').textContent = muted ? '🔇 Muted' : '🔊 Sound on';
};

/* ---- scenes and map ---- */
const places = [['🕯️','The Beginning','Where the story opens'],['🌷','Memory Garden','Pictures in bloom'],['🧩','The Little Things','Notes and a puzzle'],['💌','Secret Letters','Sealed words'],['🎄','Christmas Wonderland','Snow, lights and a gift'],['❓','The Final Destination','A mystery']];
function go(id) {
  $$('section').forEach(s => s.classList.toggle('on', s.id === id));
  scene = id;
  $('#back').hidden = !/^s[0-4]$/.test(id);
  if (bed) bed.gain.value = id === 's5' ? .12 : .0001;
  noise(.25, .15, 2500); scrollTo(0, 0);
}
function map() {
  $('#places').replaceChildren(...places.map((p, i) => {
    const b = document.createElement('button'), open = i <= done;
    const name = i === 5 && open ? 'The Coffee Destination' : p[1];
    b.innerHTML = `<b>${i === 5 && open ? '☕' : p[0]}</b><span>${name}<small>${i < done ? '✅ Stamp collected' : open ? p[2] : '🔒 Locked'}</small></span>`;
    b.disabled = !open; b.onclick = () => go('s' + i);
    return b;
  }));
  $('#hint').textContent = `${done} of 5 stamps collected`;
  go('map');
}
$('#back').onclick = () => { done = Math.max(done, +scene[1] + 1); bell(); map(); };
$('#start').onclick = map;

/* ---- opening ---- */
$('#seal').onclick = () => {
  sound(); noise(.15, .5, 4000); noise(.9, .12, 1500);
  $('.env').classList.add('open'); $('#tap').hidden = true; $('#seal').disabled = true;
  const text = "Hey Jhanvi!\n\nSomeone has prepared a tiny adventure for you.\nIt's filled with little memories, hidden surprises and something waiting at the end.\n\nShall we begin?";
  const el = $('#type'); el.hidden = false; let i = calm ? text.length : 0;
  const t = setInterval(() => { el.textContent = text.slice(0, ++i); if (i >= text.length) { clearInterval(t); $('#start').hidden = false; } }, 35);
};

/* ---- photos: also tries other extensions ---- */
function pic(m) {
  const d = document.createElement('div'), img = new Image(), base = m.image.replace(/\.\w+$/, '');
  const tries = ['jpg','jpeg','png','webp','JPG'].map(x => `${base}.${x}`).filter(p => p !== m.image);
  d.className = 'pic'; img.alt = m.caption;
  img.onerror = () => tries.length ? img.src = tries.shift() : img.replaceWith(`📷 Add ${m.image}`);
  img.src = m.image; d.append(img); return d;
}
const el = (tag, text) => Object.assign(document.createElement(tag), { textContent: text });
function view(...items) { $('#box div').replaceChildren(...items); $('#box').showModal(); noise(.3, .12, 2000); }
$('#box button').onclick = () => $('#box').close();
CONFIG.memories.forEach(m => {
  const b = el('button'); b.className = 'pol' + (m.kind === 'screenshot' ? ' shot' : '');
  b.append(pic(m), el('figcaption', m.caption));
  b.onclick = () => view(pic(m), el('figcaption', m.caption), el('p', m.description));
  $('#gallery').append(b);
  $('#film').append(pic(m));
});
addEventListener('pointermove', e => { if (!calm && scene === 's1') $('#gallery').style.translate = `${(e.clientX / innerWidth - .5) * 14}px`; });
addEventListener('scroll', () => { if (!calm && scene === 's1') $('#film').scrollLeft = scrollY / 2; });

/* ---- notes, letters, puzzle ---- */
function reveal(list, target) {
  list.forEach(n => {
    const b = el('button', n.title);
    b.onclick = () => { b.textContent = b.classList.toggle('opened') ? n.message : n.title; noise(.4, .15, 1800); };
    $(target).append(b);
  });
}
reveal(CONFIG.notes, '#notes'); reveal(CONFIG.letters, '#letters');
let next = 0;
function solve(won) {
  $('#secret').textContent = (won ? '🏅 Puzzle stamp earned! ' : '') + CONFIG.secret;
  $('#skip').hidden = true;
  $$('#puzzle button').forEach(b => b.disabled = true);
  if (won) party();
}
$$('#puzzle button').forEach(b => b.onclick = () => {
  if (+b.dataset.n === next) { b.disabled = true; note(500 + next++ * 150); if (next === 3) solve(true); }
  else { next = 0; $$('#puzzle button').forEach(x => x.disabled = false); toast('Almost! Start with writing it.'); }
});
$('#skip').onclick = () => solve(false);

/* ---- treasures ---- */
let hide;
function toast(text) { const t = $('#toast'); t.textContent = text; t.classList.add('on'); clearTimeout(hide); hide = setTimeout(() => t.classList.remove('on'), 3500); }
$$('.find').forEach((b, i) => {
  b.setAttribute('aria-label', 'Hidden treasure');
  const order = [0, 1, 2, 4, 3][i]; // message matching each object
  b.onclick = () => { b.disabled = true; b.textContent = '🏵️'; $('#count').textContent = `Treasures ${++found}/5`; bell(); toast(CONFIG.treasures[order]); };
});

/* ---- Christmas ---- */
const wishes = ['Joy to you', 'Warm days ahead', 'Lots of laughter', 'Good surprises', 'Cosy evenings', 'Reasons to smile'];
$$('.tree button').forEach((b, i) => { b.setAttribute('aria-label', 'Ornament'); b.onclick = () => { $('#orn').textContent = wishes[i]; note(900 + i * 100); }; });
$('#gift').onclick = () => { $('#wish').hidden = false; $('#gift').textContent = '🎉'; bell(); party(); };

/* ---- finale ---- */
$('#reveal').onclick = () => { $('#invite').hidden = false; $('#reveal').hidden = true; noise(.6, .15, 1800); };
$('#yes').onclick = () => { $('#reply').textContent = "Yay! It's a coffee plan then! ☕❤️ You just made this little book even sweeter."; bell(); party(); };
$('#maybe').onclick = () => $('#reply').textContent = "No worries at all! The coffee will wait (patiently, unlike most coffee). ♡";

/* ---- particles ---- */
function drop(s, c, secs) {
  if (calm) return;
  const i = el('i', s); i.style.cssText = `left:${Math.random() * 100}%;color:${c};animation-duration:${secs}s`;
  i.onanimationend = () => i.remove(); $('#fx').append(i);
}
function party() { for (let i = 0; i < 40; i++) setTimeout(() => drop(i % 2 ? '♥' : '✦', i % 2 ? '#e0777d' : '#e8c66a', 3), i * 50); }
setInterval(() => { if (!document.hidden && scene !== 's5') drop(scene === 's4' ? '❄' : '·', scene === 's4' ? '#fff' : '#e8c66a', 8); }, 500);
