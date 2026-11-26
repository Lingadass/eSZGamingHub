const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let games = [], tag = 'All', q = '';

async function loadGames() {
  try {
    const r = await fetch('games.json', { cache: 'no-cache' });
    games = (await r.json()).sort((a, b) => b.added.localeCompare(a.added));
  } catch { games = []; }
}

const thumb = g => `<div class="thumb" style="--i:'${esc(g.title[0] || '?')}'"><img loading="lazy" src="${esc(g.thumb)}" alt="" onerror="this.remove()"><span class="badge">${esc(g.type)}</span></div>`;
const card = g => `<a class="card" href="play.html?game=${encodeURIComponent(g.slug)}">${thumb(g)}<h3>${esc(g.title)}</h3><p>${g.tags.map(esc).join(', ')}</p></a>`;

function renderHub() {
  const f = games[0];
  $('#hero').innerHTML = f ? `<div><span class="live"><i></i>New this week</span><h1>${esc(f.title)}</h1><p>${esc(f.description || 'Fresh game, ready to play. No download needed.')}</p><a class="btn" href="play.html?game=${encodeURIComponent(f.slug)}">Play now</a></div><a href="play.html?game=${encodeURIComponent(f.slug)}" aria-label="Play ${esc(f.title)}">${thumb(f)}</a>`
    : `<div><h1>eSportZignal</h1><p>No games yet. Add your first game to games.json.</p></div>`;
  const tags = ['All', ...new Set(games.flatMap(g => g.tags).concat(games.map(g => g.type)))];
  $('#chips').innerHTML = tags.map(t => `<button class="chip" aria-pressed="${t === tag}" data-t="${esc(t)}">${esc(t)}</button>`).join('');
  const list = games.filter(g => (tag === 'All' || g.tags.includes(tag) || g.type === tag) && (g.title + ' ' + g.tags.join(' ')).toLowerCase().includes(q));
  $('#count').textContent = list.length + (list.length === 1 ? ' game' : ' games');
  $('#grid').innerHTML = list.length ? list.map(card).join('') : '<p class="empty">No games match. Clear the search or pick another tag.</p>';
}

async function hub() {
  await loadGames(); renderHub();
  $('#chips').addEventListener('click', e => { const b = e.target.closest('.chip'); if (b) { tag = b.dataset.t; renderHub(); } });
  $('#search').addEventListener('input', e => { q = e.target.value.trim().toLowerCase(); renderHub(); });
  let ev; const btn = $('#install');
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); ev = e; btn.hidden = false; });
  btn.onclick = async () => { if (!ev) return; ev.prompt(); await ev.userChoice; ev = null; btn.hidden = true; };
  addEventListener('appinstalled', () => btn.hidden = true);
  if (/iphone|ipad/i.test(navigator.userAgent) && !navigator.standalone) {
    btn.hidden = false; btn.textContent = 'Install';
    btn.onclick = () => alert('To install: tap the Share button, then "Add to Home Screen".');
  }
}

async function player() {
  await loadGames();
  const slug = new URLSearchParams(location.search).get('game');
  const g = games.find(x => x.slug === slug);
  if (!g) { $('#frame').hidden = true; $('#missing').hidden = false; $('#title').textContent = 'Not found'; return; }
  document.title = g.title + ' | eSportZignal';
  $('#title').textContent = g.title;
  const f = $('#frame'); f.src = `games/${g.slug}/index.html`;
  $('#reload').onclick = () => f.src = f.src;
  $('#full').onclick = () => (f.requestFullscreen || f.webkitRequestFullscreen).call(f);
}

if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js'));
$('#grid') ? hub() : player();
