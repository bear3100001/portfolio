// ===================================================================
// Psychic Hotline — game flow
// Fixed spread: Devil · Star (Bowie) · Hermit.
// Click a card -> sweep around the table to the overhead shot.
// Click the card on the table -> zoom into its world (scripted story, then live).
// "Back to the table" returns to the spread to pick another card.
// ===================================================================

const WORLDS = {
  devil: {
    name: 'The Devil', hero: 'THE STRANGER', his: 'HIS',
    card: 'assets/card-devil.jpg', sweep: 'assets/sweep-devil.mp4',
    scripted: [0,1,2,3,4].map(i => `assets/devil-world-${i}.mp4`),
    audio: 'assets/devil-drone.mp3',
    steerLabel: 'WHERE SHOULD THE STRANGER RUN?',
    chips: ['DESERT HIGHWAY','ALL-NIGHT DINER','MOTEL','CARNIVAL','SUBWAY','CHURCH','FOREST','HOSPITAL'],
    drift: 'NEXT STOP: WHEREVER THE DEVIL DRIVES HIM',
    reading: q => `The Devil. Mm. Somebody's been followed, darling… and they know it. "${q}". Don't look back.`,
  },
  star: {
    name: 'The Star', hero: 'ZIGGY', his: 'HIS',
    card: 'assets/card-star-bowie.jpg', sweep: 'assets/intro-orbit-bowie.mp4',
    scripted: [0,1,2,3,4].map(i => `assets/star-world-${i}.mp4`),
    audio: 'assets/star-glam.mp3',
    steerLabel: 'WHERE SHOULD ZIGGY RUN?',
    chips: ['DESERT DUNES','ICE CAVES','NEON CITY','JUNGLE','UNDER THE SEA','MOON BASE','VOLCANO','CANDY CLOUDS'],
    drift: 'NEXT STOP: WHEREVER THE STARS TAKE HIM',
    reading: q => `The Star! Oh honey, that's hope with glitter on it. "${q}"… the cosmos is listening.`,
  },
  finger: {
    name: 'The Finger', hero: 'THE FINGER', his: 'ITS',
    card: 'assets/card-finger.jpg', sweep: 'assets/sweep-finger.mp4',
    scripted: [0,1,2,3,4,5,6].map(i => `assets/finger-world-${i}.mp4`),
    audio: 'assets/finger-music.mp3',
    steerLabel: 'WHO SHOULD THE FINGER DEAL WITH NEXT?',
    chips: ['LITTERBUG','QUEUE JUMPER','LOUD PHONE TALKER','ROAD RAGER','BAD LANDLORD','INTERNET TROLL','NOISY NEIGHBOUR','RUDE WAITER'],
    drift: 'NEXT STOP: WHEREVER JUSTICE IS NEEDED',
    reading: q => `The Finger! Oh, honey, the universe has had ENOUGH. "${q}"… somebody's about to be told.`,
  },
  lovers: {
    name: 'The Lovers', hero: 'THE LOVERS', his: 'THEIR',
    card: 'assets/card-lovers.jpg', sweep: 'assets/sweep-lovers.mp4',
    scripted: Array.from({length: 14}, (_, i) => `assets/lovers-world-${i}.mp4`),
    audio: 'assets/lovers-music.mp3',
    // this card is 2:3, so its outline on the table differs from the others
    hot: { x: 393, y: 180, w: 79, h: 115 },
    steerLabel: 'WHAT SHOULD THE LOVERS DO NEXT?',
    chips: ['ROAD TRIP','KARAOKE NIGHT','GET A DOG','MOVE TO PARIS','OPEN A BAKERY','RETIRE TO THE SEA','SECOND HONEYMOON','TAKE UP TANGO'],
    drift: 'NEXT STOP: WHEREVER LOVE LEADS',
    reading: q => `The Lovers… ohh, my heart. A whole lifetime in one card, darling. "${q}"… let's watch it unfold.`,
  },
  hermit: {
    name: 'The Hermit', hero: 'THE HERMIT', his: 'HIS',
    card: 'assets/card-hermit.jpg', sweep: 'assets/sweep-hermit.mp4',
    scripted: [0,1,2,3,4,5].map(i => `assets/hermit-world-${i}.mp4`),
    audio: 'assets/hermit-music.mp3',
    steerLabel: 'WHERE SHOULD THE HERMIT WANDER?',
    chips: ['BAMBOO FOREST','SNOWY PASS','RIVER BOATS','CHERRY BLOSSOMS','MOUNTAIN TEMPLE','LANTERN FESTIVAL','STORM AT SEA','RICE FIELDS'],
    drift: 'NEXT STOP: WHEREVER THE ROAD LEADS',
    reading: q => `The Hermit. A lone blade, a long road. "${q}"… the answer walks alone, sugar.`,
  },
};
// Left to right on the table. A card only appears once its world exists in WORLDS.
const SPREAD = ['devil', 'finger', 'star', 'lovers', 'hermit'].filter(id => WORLDS[id]);

// ---- caller question -> a generic question about the card's hero ----
const THEMES = [
  [/\b(love|lover|relationship|partner|boyfriend|girlfriend|husband|wife|crush|marr|wedding|soulmate|dating|date|heart)/i, 'FIND LOVE'],
  [/\b(money|rich|wealth|job|career|work|boss|promotion|business|pay|salary|success|famous|fame)/i, 'FIND {HIS} FORTUNE'],
  [/\b(health|sick|ill|illness|heal|recover|better|hospital)/i, 'BE MADE WHOLE AGAIN'],
  [/\b(home|move|moving|travel|where|place|city|country|leave)/i, 'FIND {HIS} WAY HOME'],
  [/\b(happy|happiness|joy|peace|calm|content)/i, 'FIND PEACE'],
  [/\b(safe|fear|afraid|scared|danger|escape|trouble|enem)/i, 'ESCAPE {HIS} FATE'],
  [/\b(friend|family|mother|mum|mom|father|dad|sister|brother|child|kids|baby)/i, 'FIND {HIS} PEOPLE'],
  [/\b(purpose|meaning|path|destiny|calling|future|become)/i, 'FIND {HIS} PURPOSE'],
];
function themeOf(q){
  for(const [re, phrase] of THEMES) if(re.test(q)) return phrase;
  return 'FIND {HIS} FATE';
}
function worldQuestion(q, w){
  return `WILL ${w.hero} ${themeOf(q).replace('{HIS}', w.his)}?`;
}

// ---- state ----
const $ = s => document.querySelector(s);
const lower = $('#lower'), spreadEl = $('#spread'), vid = $('#vid'), bg = $('#bg'),
      hotspot = $('#hotspot'), backBtn = $('#back'), qtitle = $('#qtitle'), sfx = $('#sfx'),
      meter = $('#meter'), tracking = $('#tracking'), nextTag = $('#nexttag');
let caller = 1, question = '', phase = 'title', current = null, run = 0, prefetch = null;
const played = new Set();
const live = { step: 0, steer: '', world: 'star' };
// DEMO: no game server (e.g. a static host). Story beats play the pre-made MachGen clips; nothing is generated.
let DEMO = new URLSearchParams(location.search).has('demo');
const demoCheck = DEMO ? Promise.resolve() : fetch('api/status').then(r => { if(!r.ok) DEMO = true; }).catch(() => { DEMO = true; });

// Madame Stella's voice: pre-recorded lines (MachGen · ElevenLabs "Sarah") in assets/voice/<key>.mp3.
// Captions still show the caller's own words; anything without a recording falls back to the Mac voice.
const stellaAudio = new Audio(); stellaAudio.preload = 'auto';
function say(text, tag = 'MADAME STELLA', key = null){
  lower.innerHTML = `<span class="tag">${tag}:</span> ${text}`;
  lower.classList.remove('show'); void lower.offsetWidth; lower.classList.add('show');
  try{ speechSynthesis.cancel(); }catch(e){}
  stellaAudio.pause();
  if(key){
    stellaAudio.src = `assets/voice/${key}.mp3`; stellaAudio.currentTime = 0; stellaAudio.volume = 1;
    stellaAudio.play().catch(() => speak(text));
    return;
  }
  speak(text);
}
function speak(text){
  try{
    const u = new SpeechSynthesisUtterance(text);
    const v = stellaVoice(); if(v){ u.voice = v; u.lang = v.lang; }
    u.rate = .86; u.pitch = .82;
    speechSynthesis.speak(u);
  }catch(e){}
}
// Madame Stella: a warm, mature female voice. Best available on the machine, in order of preference.
const STELLA_VOICES = ['Zoe (Premium)','Zoe (Enhanced)','Ava (Premium)','Ava (Enhanced)','Allison (Enhanced)','Samantha (Enhanced)',
  'Google US English','Microsoft Aria Online (Natural) - English (United States)','Microsoft Jenny Online (Natural) - English (United States)',
  'Zoe','Ava','Allison','Samantha','Karen','Moira','Tessa','Victoria'];
let _voice = null;
function stellaVoice(){
  if(_voice) return _voice;
  const vs = speechSynthesis.getVoices(); if(!vs.length) return null;
  for(const name of STELLA_VOICES){ const v = vs.find(x => x.name === name); if(v) return _voice = v; }
  return _voice = vs.find(x => /en[-_]US/i.test(x.lang) && /female|woman|zoe|ava|samantha|allison|aria|jenny/i.test(x.name)) || vs.find(x => /^en/i.test(x.lang)) || null;
}
try{ speechSynthesis.onvoiceschanged = () => { _voice = null; stellaVoice(); }; }catch(e){}
const wait = ms => new Promise(r => setTimeout(r, ms));

// ---- title / call-in / question ----
function title(){
  phase = 'title';
  lower.innerHTML = `<span class="tag">LINES ARE OPEN</span> — PRESS ENTER OR CLICK TO CALL IN<small>1-900-ASK-STELLA · $2.99/MIN · MUST BE 18</small>`;
  lower.classList.add('show');
}
function callIn(){
  phase = 'ask';
  say("Ooh, we have a caller! You're live with Madame Stella, darling. Now… what do you want to ask the cards?", 'MADAME STELLA', 'greet');
  setTimeout(() => {
    lower.innerHTML = `<span class="tag">CALLER #${caller}:</span> <input id="q" maxlength="80" placeholder="TYPE YOUR QUESTION…" autocomplete="off"><small>PRESS ENTER TO ASK</small>`;
    const q = $('#q'); q.focus();
    q.addEventListener('keydown', e => { if(e.key === 'Enter' && q.value.trim()){ e.preventDefault(); question = q.value.trim(); deal(); } });
  }, 2600);
}

// ---- the spread: always Devil · Star · Hermit ----
function deal(){
  phase = 'pick';
  backToTableVisuals();
  spreadEl.innerHTML = '';
  SPREAD.forEach((id, i) => {
    const el = document.createElement('div');
    el.className = 'card' + (played.has(id) ? ' used' : '');
    el.innerHTML = `<div class="back"></div><div class="face" style="background-image:url('${WORLDS[id].card}')"></div>`;
    el.title = played.has(id) ? 'Already visited' : 'Choose this card';
    el.addEventListener('click', ev => { ev.stopPropagation(); pick(id, el); });
    spreadEl.appendChild(el);
    setTimeout(() => el.classList.add('dealt'), 250 + i * 180);
  });
  setTimeout(() => played.size
    ? say("Back at my table, sugar. Which one calls to you now?", 'MADAME STELLA', 'again')
    : say("Five cards, darling. Let your hand be guided… and choose one.", 'MADAME STELLA', SPREAD.length === 5 ? 'deal' : null), 800);
}

// ---- pick: flip, reading, sweep around the table to the overhead shot ----
async function pick(id, el){
  if(phase !== 'pick' || played.has(id)) return;
  phase = 'sweep'; current = id;
  const w = WORLDS[id];
  // Start generating story beat 1 now (from the zoom clip's last frame, on disk) so it is ready when they step inside.
  live.world = id; live.step = 0; live.steer = '';
  if(!new URLSearchParams(location.search).has('scripted')) prefetch = { id, promise: requestNext(w.scripted[0], w, 1) };
  el.classList.add('flipped');
  say(w.reading(question), 'MADAME STELLA', `read-${id}`);
  await wait(3200);
  spreadEl.innerHTML = '';
  await playOnce(w.sweep);               // ends and holds on the overhead frame
  phase = 'overhead';
  placeHotspot(w.hot || CARD_BOX);
  hotspot.classList.add('show');
  say(`Look closer… touch the card, and step inside ${w.name}.`, 'MADAME STELLA', `in-${id}`);
}

// Card position in the last frame of the sweep clips, in video pixels (clips are 864x480), measured from the frames.
const CARD_BOX = { x: 396, y: 176, w: 73, h: 122 };
// Map video pixels to the stage, matching object-fit:cover (864x480 is a little wider than 16:9, so the sides are cropped).
function placeHotspot(b){
  const st = $('#stage').getBoundingClientRect();
  const vw = vid.videoWidth || 864, vh = vid.videoHeight || 480;
  const s = Math.max(st.width / vw, st.height / vh);
  const ox = (st.width - vw * s) / 2, oy = (st.height - vh * s) / 2;
  Object.assign(hotspot.style, { left: (ox + b.x * s) + 'px', top: (oy + b.y * s) + 'px', width: (b.w * s) + 'px', height: (b.h * s) + 'px' });
}
addEventListener('resize', () => { if(phase === 'overhead') placeHotspot(WORLDS[current].hot || CARD_BOX); });

// ---- click the card on the table: zoom into its world ----
hotspot.addEventListener('click', ev => { ev.stopPropagation(); if(phase === 'overhead') enterWorld(current); });

async function enterWorld(id){
  phase = 'world';
  const w = WORLDS[id], token = ++run;
  played.add(id);
  hotspot.classList.remove('show');
  lower.classList.remove('show');
  try{ speechSynthesis.cancel(); }catch(e){}
  stellaAudio.pause();
  live.world = id; live.steer = '';
  backBtn.classList.add('show');
  if(w.audio){ sfx.src = w.audio; sfx.loop = true; sfx.volume = .75; sfx.currentTime = 0; sfx.play().catch(()=>{}); }

  // Tonight's question, as a broadcast title card
  qtitle.innerHTML = `<small>TONIGHT'S QUESTION</small>${worldQuestion(question, w)}`;
  qtitle.classList.add('show'); setTimeout(() => qtitle.classList.remove('show'), 5500);

  steerUI(w);
  const scripted = new URLSearchParams(location.search).has('scripted');
  await worldLoop(w, token, scripted);
}

// ---- back to the table ----
backBtn.addEventListener('click', ev => { ev.stopPropagation(); backToTable(); });
function backToTable(){
  run++;                                   // cancels the running world loop
  prefetch = null;
  sfx.pause();
  document.querySelectorAll('#stage video.layer').forEach(v => v.remove());
  vid.classList.remove('on'); vid.pause();
  deal();
}
function backToTableVisuals(){
  backBtn.classList.remove('show'); hotspot.classList.remove('show');
  steerUI(null); meter.classList.remove('show'); tracking.classList.remove('show');
  qtitle.classList.remove('show'); nextTag.textContent = '';
}

// ---- video helpers ----
function playOnce(src){
  return new Promise(res => {
    vid.src = src; vid.loop = false;
    vid.onended = res; vid.onerror = res;
    vid.classList.add('on');
    vid.play().catch(res);
  });
}
function playLayer(src, prev){
  return new Promise(res => {
    const v = document.createElement('video');
    v.className = 'layer'; v.src = src; v.muted = true; v.playsInline = true; v.preload = 'auto';
    $('#stage').insertBefore(v, $('#hotspot'));
    v.oncanplay = () => {
      v.oncanplay = null; v.style.opacity = 1;
      if(prev) prev.remove(); else vid.classList.remove('on');
      v.play().catch(()=>{});
      res({ el: v, ended: new Promise(r => { v.onended = r; v.onerror = r; }) });
    };
  });
}
function lastFrame(src){
  return new Promise((res, rej) => {
    const v = document.createElement('video');
    v.muted = true; v.preload = 'auto'; v.src = src;
    v.onloadedmetadata = () => { v.currentTime = Math.max(0, v.duration - 0.05); };
    v.onseeked = () => {
      const c = document.createElement('canvas'); c.width = 854; c.height = 480;
      c.getContext('2d').drawImage(v, 0, 0, c.width, c.height);
      res(c.toDataURL('image/jpeg', 0.85)); v.removeAttribute('src'); v.load();
    };
    v.onerror = () => rej(new Error('could not read frame'));
  });
}

// ---- live generation ----
function requestNext(src, w, beat = null){
  if(DEMO){ live.step++; return Promise.resolve({ error: 'demo' }); }
  const steer = live.steer; live.steer = ''; live.step++;
  nextTag.textContent = steer ? `NEXT STOP: ${steer}` : (beat ? '' : w.drift);
  return lastFrame(src)
    .then(frame => fetch('/api/next', { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ frame, steer, step: live.step, world: live.world, beat,
                             theme: themeOf(question).replace('{HIS}', 'his').toLowerCase() }) }))
    .then(r => r.json())
    .catch(e => ({ error: e.message }));
}
// LIVE = generated during the show from the frame on screen. BACKUP = pre-made clip used because the live one was late.
function showMeter(r, mode = 'LIVE'){
  if(mode === 'BACKUP'){
    meter.innerHTML = DEMO ? `<span class="mode backup">● DEMO</span> PRE-MADE MACHGEN CLIP`
      : `<span class="mode backup">● BACKUP</span> PRE-MADE CLIP<br><small>LIVE CLIP STILL IN QUEUE</small>`;
  } else {
    if(r.gen_secs == null) return;
    const x = (r.clip_secs / r.gen_secs).toFixed(1);
    meter.innerHTML = `<span class="mode live">● LIVE</span> GEN <b>${(+r.gen_secs).toFixed(1)}s</b> · CLIP ${r.clip_secs}s · <b>${x}× REALTIME</b>`
      + (r.queue_secs ? `<br><small>QUEUE ${(+r.queue_secs).toFixed(1)}s</small>` : '') + (r.dry ? '<br><small>DRY RUN</small>' : '');
  }
  meter.classList.add('show');
}
// How long a story beat waits for its live clip before using the backup.
// After a live clip the next one has had ~13s to generate, so a short wait is enough. After a backup it has had
// far less (backup clips are 6.5s), so wait longer and slow the backup a little, or the story never gets back to live.
const GRACE_MS = 1200, GRACE_AFTER_BACKUP_MS = 4500, BACKUP_RATE = 0.8;

// Live-first world:
//   clip 0 (zoom into the card) is pre-made; its last frame is on disk, so beat 1 starts generating the moment you click.
//   Story beats 1..n are generated live from the frame on screen. If a beat's live clip isn't back
//   GRACE_MS after the current clip ends, its pre-made backup plays instead and the story carries on.
//   After the story, free roam: live only, steered by the caller (TRACKING if a clip is late).
async function worldLoop(w, token, scriptedOnly){
  const alive = () => token === run;
  const S = w.scripted;
  if(scriptedOnly){
    let cur = null;
    for(const src of S){ cur = await playLayer(src, cur && cur.el); if(!alive()) return; await cur.ended; if(!alive()) return; }
    return;
  }
  await demoCheck;
  let beat = 1, src = S[0], lastWasBackup = false;
  let next = (prefetch && prefetch.id === live.world) ? prefetch.promise : requestNext(src, w, beat < S.length ? beat : null);
  prefetch = null;
  let cur = await playLayer(S[0]);
  while(alive()){
    await cur.ended;
    if(!alive()) return;
    const inStory = beat < S.length;
    if(DEMO && !inStory) return;                         // demo: the story ends on its last frame; Back to the table stays up
    let r;
    if(inStory){
      let ready = false; next.then(() => ready = true); await wait(0);
      if(lastWasBackup && !ready && !DEMO) tracking.classList.add('show');   // brief hold so the story can get back to live
      r = await Promise.race([next, wait(DEMO ? 0 : lastWasBackup ? GRACE_AFTER_BACKUP_MS : GRACE_MS).then(() => null)]);
      tracking.classList.remove('show');
    } else {
      let settled = false; next.then(() => settled = true); await wait(0);
      if(!settled) tracking.classList.add('show');
      r = await next;
      tracking.classList.remove('show');
    }
    if(!alive()) return;

    if(inStory && (!r || r.error)){
      showMeter(null, 'BACKUP');                       // late or failed: the pre-made beat keeps the show moving
      cur = await playLayer(S[beat], cur.el); src = S[beat];
      cur.el.playbackRate = DEMO ? 1 : BACKUP_RATE; lastWasBackup = true;
    } else if(r.error){
      say(`The signal's breaking up, darling… hold on. (${r.error})`, 'TECHNICAL DIFFICULTIES', 'static');
      if(/cap reached/.test(r.error)) return;
      await wait(2500); next = requestNext(src, w); continue;
    } else {
      showMeter(r, 'LIVE');
      cur = await playLayer(r.video, cur.el); src = r.video; lastWasBackup = false;
    }
    if(!alive()) return;
    beat++;
    next = requestNext(src, w, beat < S.length ? beat : null);   // next clip generates while this one plays
  }
}

// ---- caller steering ----
function steerUI(w){
  const box = $('#steer');
  if(!w){ box.classList.remove('show'); box.innerHTML = ''; return; }
  box.innerHTML = `<div class="row"><span class="tag">CALLER #${caller} — ${w.steerLabel}</span>
    <input id="steerq" maxlength="60" placeholder="TYPE A PLACE + ENTER" autocomplete="off"></div>
    <div class="chips">${w.chips.map(s => `<button>${s}</button>`).join('')}</div>`;
  box.classList.add('show');
  const set = s => { live.steer = s.toUpperCase(); nextTag.textContent = `QUEUED: ${live.steer}`; };
  box.querySelector('#steerq').addEventListener('keydown', e => { if(e.key === 'Enter' && e.target.value.trim()){ set(e.target.value.trim()); e.target.value = ''; } });
  box.querySelectorAll('.chips button').forEach(b => b.addEventListener('click', ev => { ev.stopPropagation(); set(b.textContent); }));
}

// ---- input ----
addEventListener('keydown', e => { if(phase === 'title' && e.key === 'Enter') callIn(); });
$('#stage').addEventListener('click', () => { if(phase === 'title') callIn(); });

// ---- grain ----
const g = $('#grain'), gx = g.getContext('2d'); g.width = 320; g.height = 180;
const img = gx.createImageData(320, 180);
(function noise(){
  for(let i = 0; i < img.data.length; i += 4){ const v = Math.random() * 255 | 0; img.data[i] = img.data[i+1] = img.data[i+2] = v; img.data[i+3] = 255; }
  gx.putImageData(img, 0, 0); requestAnimationFrame(noise);
})();

title();
