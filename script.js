/**
 * ═══════════════════════════════════════════════════════════════════════
 *  DRAW & GUESS  –  Complete Skribbl.io Clone
 *  Multiplayer via WebRTC DataChannels (P2P) + PeerJS public broker
 * ═══════════════════════════════════════════════════════════════════════
 *
 *  HOW MULTIPLAYER WORKS (no backend needed):
 *  ─────────────────────────────────────────
 *  1. PeerJS (free, open-source) provides a PUBLIC signaling server that
 *     exchanges the WebRTC SDP offer/answer and ICE candidates between peers.
 *     This initial handshake is tiny (<1 KB) and free.
 *  2. Once connected, ALL game data flows DIRECTLY between browsers via
 *     WebRTC DataChannels – no server ever sees the game messages.
 *  3. Google's free STUN servers help peers behind NAT discover their
 *     public IP so they can connect directly.
 *  4. The HOST's browser acts as the game server – it runs all game logic
 *     and broadcasts state to all connected peers.
 *
 *  ROOM CODE SYSTEM:
 *  ─────────────────
 *  • Host generates a 6-char alphanumeric room code.
 *  • That code IS the PeerJS peer ID (prefixed with "dg-").
 *  • Joiners connect to "dg-ROOMCODE" to reach the host directly.
 *
 *  CHEAT CODES (type in chat):
 *  ───────────────────────────
 *  • "!showword"  → reveals the current word in a popup
 *  • "!cheat"     → same as above
 *  • "!hint"      → shows one extra letter revealed
 *  • "!score"     → shows all current scores in chat
 */

'use strict';

/* ════════════════════════════════════════════════════════════
   WORD LISTS
════════════════════════════════════════════════════════════ */
const WORD_LISTS = {
  default: [
    'apple','banana','guitar','elephant','umbrella','keyboard','lighthouse',
    'bicycle','tornado','butterfly','telescope','calendar','mushroom','penguin',
    'submarine','volcano','dinosaur','rainbow','snowflake','treasure','hurricane',
    'astronaut','pyramid','octopus','cactus','fireplace','jellyfish','helicopter',
    'skateboard','waterfall','compass','lantern','anchor','castle','dragon',
    'robot','wizard','ninja','pirate','mermaid','unicorn','phoenix','vampire',
    'zombie','alien','spaceship','satellite','rocket','comet','galaxy',
    'mountain','forest','desert','ocean','river','island','cave','beach',
    'bridge','tunnel','stadium','museum','library','hospital','school',
    'clock','mirror','candle','ladder','hammer','scissors','magnet','balloon',
    'camera','microphone','trophy','medal','crown','sword','shield','bow',
    'arrow','net','bucket','shovel','axe','rope','chain','key','lock',
    'door','window','chair','table','sofa','lamp','fan','remote',
    'phone','laptop','tablet','speaker','headphones','mouse','printer',
    'basketball','football','tennis','golf','baseball','swimming','skiing',
    'skating','boxing','wrestling','archery','cycling','running','jumping',
    'painting','drawing','writing','reading','cooking','gardening','fishing',
    'camping','hiking','surfing','diving','climbing','bowling','dancing',
    'singing','acting','juggling','magic','chess','checkers','poker','dominoes'
  ],
  animals: [
    'dog','cat','elephant','lion','tiger','bear','wolf','fox','rabbit','deer',
    'horse','cow','pig','sheep','goat','chicken','duck','goose','turkey','eagle',
    'hawk','owl','parrot','penguin','flamingo','peacock','swan','crane','heron',
    'shark','whale','dolphin','octopus','squid','jellyfish','crab','lobster',
    'seahorse','starfish','turtle','crocodile','alligator','lizard','gecko',
    'snake','cobra','python','chameleon','iguana','frog','toad','salamander',
    'butterfly','bee','ant','grasshopper','dragonfly','ladybug','caterpillar',
    'scorpion','spider','tarantula','gorilla','chimpanzee','orangutan','baboon',
    'monkey','lemur','koala','kangaroo','platypus','wombat','panda','raccoon',
    'skunk','badger','otter','beaver','squirrel','chipmunk','hamster','mouse',
    'rat','gerbil','guinea pig','hedgehog','porcupine','armadillo','anteater',
    'giraffe','zebra','hippo','rhino','camel','llama','alpaca','bison','moose',
    'reindeer','caribou','elk','antelope','gazelle','cheetah','leopard','jaguar',
    'cougar','lynx','bobcat','hyena','jackal','coyote','dingo','meerkat','warthog'
  ],
  food: [
    'pizza','burger','hotdog','sandwich','taco','burrito','sushi','ramen',
    'pasta','spaghetti','lasagna','risotto','paella','curry','stew','soup',
    'salad','coleslaw','guacamole','hummus','bruschetta','spring roll',
    'dumpling','dim sum','wonton','noodles','fried rice','biryani','kebab',
    'shawarma','falafel','pita','bagel','croissant','pretzel','muffin',
    'pancake','waffle','crepe','donut','churro','eclair','macaron','tiramisu',
    'cheesecake','brownie','cookie','cupcake','ice cream','gelato','sorbet',
    'pudding','mousse','flan','crème brûlée','apple pie','cherry pie','lemon tart',
    'chocolate','vanilla','strawberry','blueberry','mango','pineapple',
    'watermelon','coconut','avocado','tomato','potato','broccoli','carrot',
    'onion','garlic','pepper','cucumber','lettuce','spinach','mushroom',
    'eggplant','zucchini','corn','peas','beans','lentil','chickpeas',
    'chicken','beef','pork','lamb','salmon','tuna','shrimp','lobster',
    'crab','scallop','oyster','clam','bacon','sausage','ham','pepperoni',
    'cheese','butter','milk','yogurt','cream','egg','honey','jam','syrup',
    'ketchup','mustard','mayonnaise','hot sauce','soy sauce','vinegar',
    'coffee','tea','lemonade','smoothie','milkshake','juice','soda','beer','wine'
  ],
  movies: [
    'avatar','titanic','inception','interstellar','matrix','gladiator',
    'braveheart','shrek','frozen','moana','coco','up','wall-e','ratatouille',
    'finding nemo','toy story','lion king','aladdin','beauty and beast',
    'cinderella','snow white','mulan','hercules','pocahontas','tarzan',
    'batman','superman','spiderman','ironman','thor','hulk','avengers',
    'jurassic park','king kong','godzilla','jaws','alien','predator',
    'terminator','robocop','transformers','tron','blade runner','star wars',
    'star trek','guardians of galaxy','black panther','wonder woman',
    'aquaman','flash','green lantern','deadpool','wolverine','x-men',
    'fantastic four','doctor strange','ant-man','captain america',
    'pirates of caribbean','indiana jones','james bond','mission impossible',
    'fast furious','john wick','taken','bourne identity','die hard',
    'home alone','macaulay culkin','kevin hart','will smith','tom hanks',
    'leonardo dicaprio','brad pitt','angelina jolie','scarlett johansson',
    'jennifer lawrence','emma stone','ryan reynolds','chris evans',
    'harry potter','lord of rings','hobbit','narnia','hunger games',
    'divergent','maze runner','twilight','percy jackson','spider verse',
    'into the spiderverse','big hero','incredibles','cars','monsters inc'
  ]
};

/* ════════════════════════════════════════════════════════════
   PLAYER AVATAR COLORS
════════════════════════════════════════════════════════════ */
const AVATAR_COLORS = [
  '#6c63ff','#ff6584','#43c6ac','#f7971e','#f953c6',
  '#b91d73','#00b09b','#96c93d','#fd746c','#a18cd1',
  '#fda085','#89f7fe','#66a6ff','#f093fb','#4facfe'
];

/* ════════════════════════════════════════════════════════════
   DRAWING COLORS PALETTE
════════════════════════════════════════════════════════════ */
const PALETTE_COLORS = [
  '#000000','#ffffff','#808080','#c0c0c0',
  '#ff0000','#ff6600','#ffff00','#00ff00',
  '#00ffff','#0000ff','#ff00ff','#ff69b4',
  '#8b0000','#804000','#808000','#008000',
  '#008080','#000080','#800080','#800000',
  '#ffa500','#ffff80','#80ff80','#80ffff',
  '#8080ff','#ff80ff','#c0a040','#704214',
  '#fffacd','#deb887'
];

/* ════════════════════════════════════════════════════════════
   SOUND EFFECTS (Web Audio API – no external files)
════════════════════════════════════════════════════════════ */
class SoundFX {
  constructor() {
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch(e) { this.ctx = null; }
  }

  _play(freq, type, duration, gainVal = 0.3) {
    if (!this.ctx) return;
    try {
      const osc  = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.type = type;
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
      gain.gain.setValueAtTime(gainVal, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
      osc.start(this.ctx.currentTime);
      osc.stop(this.ctx.currentTime + duration);
    } catch(e) {}
  }

  correct() {
    // Happy ascending arpeggio
    [523, 659, 784, 1047].forEach((f, i) => {
      setTimeout(() => this._play(f, 'sine', 0.25, 0.4), i * 80);
    });
  }

  wrong() {
    this._play(200, 'sawtooth', 0.15, 0.2);
  }

  newRound() {
    [440, 550, 660].forEach((f, i) => {
      setTimeout(() => this._play(f, 'triangle', 0.3, 0.35), i * 100);
    });
  }

  timerTick() {
    this._play(880, 'square', 0.08, 0.15);
  }

  join() {
    this._play(600, 'sine', 0.2, 0.25);
    setTimeout(() => this._play(800, 'sine', 0.2, 0.25), 120);
  }

  leave() {
    this._play(400, 'sine', 0.2, 0.25);
    setTimeout(() => this._play(250, 'sine', 0.2, 0.25), 120);
  }

  gameOver() {
    [784,740,698,659,622,587].forEach((f,i) => {
      setTimeout(() => this._play(f, 'sine', 0.4, 0.35), i * 120);
    });
  }

  resume() {
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }
}

const sfx = new SoundFX();
document.addEventListener('click', () => sfx.resume(), { once: true });

/* ════════════════════════════════════════════════════════════
   UTILITY FUNCTIONS
════════════════════════════════════════════════════════════ */

/** Generate 6-char random room code */
function genRoomCode() {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
}

/** Get a random subset of n items from an array */
function getRandom(arr, n = 1) {
  const copy = [...arr].sort(() => Math.random() - 0.5);
  return n === 1 ? copy[0] : copy.slice(0, n);
}

/** Show toast notification */
function toast(msg, type = 'info', duration = 3000) {
  const icons = { success: '✅', error: '❌', info: 'ℹ️', warning: '⚠️' };
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.innerHTML = `<span>${icons[type] || ''}</span><span>${msg}</span>`;
  document.getElementById('toast-container').appendChild(el);
  setTimeout(() => el.remove(), duration);
}

/** Show a screen, hide others */
function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
}

/** Create consistent avatar style */
function avatarStyle(name) {
  const idx = name.charCodeAt(0) % AVATAR_COLORS.length;
  return `background:${AVATAR_COLORS[idx]};color:#fff`;
}

/** Word → dashes for display */
function wordToDashes(word) {
  return word.split('').map(c => c === ' ' ? '<span class="hint-letter">  </span>' : '<span class="hint-letter">_</span>').join(' ');
}

/** Check if guess is close (within 1-2 edits) */
function isCloseGuess(guess, word) {
  if (!guess || !word) return false;
  const g = guess.toLowerCase().trim();
  const w = word.toLowerCase().trim();
  if (g === w) return false;
  if (Math.abs(g.length - w.length) > 2) return false;
  // Simple edit distance
  const dp = Array.from({length: g.length+1}, (_, i) =>
    Array.from({length: w.length+1}, (_, j) => i === 0 ? j : j === 0 ? i : 0)
  );
  for (let i = 1; i <= g.length; i++)
    for (let j = 1; j <= w.length; j++)
      dp[i][j] = g[i-1] === w[j-1] ? dp[i-1][j-1]
        : 1 + Math.min(dp[i-1][j], dp[i][j-1], dp[i-1][j-1]);
  return dp[g.length][w.length] <= 2;
}

/** Deep clone */
const clone = v => JSON.parse(JSON.stringify(v));

/* ════════════════════════════════════════════════════════════
   CANVAS DRAWING ENGINE
════════════════════════════════════════════════════════════ */
class DrawingEngine {
  constructor(canvasEl) {
    this.canvas   = canvasEl;
    this.ctx      = canvasEl.getContext('2d');
    this.painting = false;
    this.lastX    = 0;
    this.lastY    = 0;
    this.color    = '#000000';
    this.size     = 8;
    this.tool     = 'brush'; // brush | eraser | fill
    this.enabled  = false;
    this.onDraw   = null; // callback(data) when user draws

    this._bindEvents();
  }

  _bindEvents() {
    const c = this.canvas;
    // Mouse
    c.addEventListener('mousedown',  e => this._start(e));
    c.addEventListener('mousemove',  e => this._move(e));
    c.addEventListener('mouseup',    e => this._end(e));
    c.addEventListener('mouseleave', e => this._end(e));
    // Touch
    c.addEventListener('touchstart', e => { e.preventDefault(); this._start(e.touches[0]); }, { passive: false });
    c.addEventListener('touchmove',  e => { e.preventDefault(); this._move(e.touches[0]);  }, { passive: false });
    c.addEventListener('touchend',   e => { e.preventDefault(); this._end(e.changedTouches[0]); }, { passive: false });
  }

  _getPos(e) {
    const rect  = this.canvas.getBoundingClientRect();
    const scaleX = this.canvas.width  / rect.width;
    const scaleY = this.canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top)  * scaleY
    };
  }

  _start(e) {
    if (!this.enabled) return;
    const pos = this._getPos(e);
    this.painting = true;
    this.lastX = pos.x;
    this.lastY = pos.y;

    if (this.tool === 'fill') {
      this._floodFill(Math.round(pos.x), Math.round(pos.y), this.color);
      if (this.onDraw) {
        const imgData = this.canvas.toDataURL('image/webp', 0.5);
        this.onDraw({ type: 'fill_snapshot', data: imgData });
      }
      this.painting = false;
      return;
    }
    // Draw a dot on click
    this._drawSegment(pos.x, pos.y, pos.x, pos.y);
    if (this.onDraw) {
      this.onDraw({ type: 'start', x: pos.x, y: pos.y, color: this.color, size: this.size, tool: this.tool });
    }
  }

  _move(e) {
    if (!this.enabled || !this.painting || this.tool === 'fill') return;
    const pos = this._getPos(e);
    this._drawSegment(this.lastX, this.lastY, pos.x, pos.y);
    if (this.onDraw) {
      this.onDraw({ type: 'draw', x1: this.lastX, y1: this.lastY, x2: pos.x, y2: pos.y, color: this.color, size: this.size, tool: this.tool });
    }
    this.lastX = pos.x;
    this.lastY = pos.y;
  }

  _end(e) {
    if (!this.painting) return;
    this.painting = false;
    if (this.onDraw) {
      this.onDraw({ type: 'end' });
    }
  }

  _drawSegment(x1, y1, x2, y2) {
    const ctx = this.ctx;
    ctx.save();
    ctx.globalCompositeOperation = this.tool === 'eraser' ? 'destination-out' : 'source-over';
    ctx.strokeStyle = this.tool === 'eraser' ? 'rgba(0,0,0,1)' : this.color;
    ctx.lineWidth   = this.tool === 'eraser' ? this.size * 2 : this.size;
    ctx.lineCap     = 'round';
    ctx.lineJoin    = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.restore();
  }

  /** Flood fill using scanline */
  _floodFill(startX, startY, fillColorHex) {
    const ctx    = this.ctx;
    const canvas = this.canvas;
    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data   = imgData.data;
    const w = canvas.width;
    const h = canvas.height;

    const idx = (x, y) => (y * w + x) * 4;
    const startIdx = idx(startX, startY);
    const sr = data[startIdx], sg = data[startIdx+1], sb = data[startIdx+2], sa = data[startIdx+3];

    // Parse fill color
    const fc = document.createElement('canvas');
    fc.width = fc.height = 1;
    const fctx = fc.getContext('2d');
    fctx.fillStyle = fillColorHex;
    fctx.fillRect(0, 0, 1, 1);
    const fd = fctx.getImageData(0, 0, 1, 1).data;
    const fr = fd[0], fg = fd[1], fb = fd[2], fa = fd[3];

    if (sr === fr && sg === fg && sb === fb && sa === fa) return;

    const match = i => data[i]===sr && data[i+1]===sg && data[i+2]===sb && data[i+3]===sa;
    const paint = i => { data[i]=fr; data[i+1]=fg; data[i+2]=fb; data[i+3]=fa; };

    const stack = [[startX, startY]];
    while (stack.length) {
      const [x, y] = stack.pop();
      if (x < 0 || x >= w || y < 0 || y >= h) continue;
      const i = idx(x, y);
      if (!match(i)) continue;
      paint(i);
      stack.push([x+1,y],[x-1,y],[x,y+1],[x,y-1]);
    }
    ctx.putImageData(imgData, 0, 0);
  }

  /** Replay remote draw event */
  replayEvent(ev) {
    if (ev.type === 'start') {
      const prevTool  = this.tool;
      const prevColor = this.color;
      const prevSize  = this.size;
      this.tool  = ev.tool;
      this.color = ev.color;
      this.size  = ev.size;
      this._drawSegment(ev.x, ev.y, ev.x, ev.y);
      this.tool  = prevTool;
      this.color = prevColor;
      this.size  = prevSize;
    } else if (ev.type === 'draw') {
      const ctx = this.ctx;
      ctx.save();
      ctx.globalCompositeOperation = ev.tool === 'eraser' ? 'destination-out' : 'source-over';
      ctx.strokeStyle = ev.tool === 'eraser' ? 'rgba(0,0,0,1)' : ev.color;
      ctx.lineWidth   = ev.tool === 'eraser' ? ev.size * 2 : ev.size;
      ctx.lineCap     = 'round';
      ctx.lineJoin    = 'round';
      ctx.beginPath();
      ctx.moveTo(ev.x1, ev.y1);
      ctx.lineTo(ev.x2, ev.y2);
      ctx.stroke();
      ctx.restore();
    } else if (ev.type === 'clear') {
      this.clear(false);
    } else if (ev.type === 'fill_snapshot') {
      const img = new Image();
      img.onload = () => this.ctx.drawImage(img, 0, 0);
      img.src = ev.data;
    }
  }

  clear(broadcast = true) {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.ctx.fillStyle = '#ffffff';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    if (broadcast && this.onDraw) {
      this.onDraw({ type: 'clear' });
    }
  }

  setTool(t) { this.tool = t; }
  setColor(c) { this.color = c; }
  setSize(s)  { this.size = s; }
  enable()    { this.enabled = true;  this.canvas.classList.add('my-turn'); }
  disable()   { this.enabled = false; this.canvas.classList.remove('my-turn'); }
}

/* ════════════════════════════════════════════════════════════
   PEER-TO-PEER NETWORK LAYER  (PeerJS wrapper)
════════════════════════════════════════════════════════════ */
class P2PNetwork {
  constructor() {
    this.peer        = null;  // PeerJS Peer object
    this.connections = {};    // peerId → DataConnection (host only)
    this.hostConn    = null;  // connection to host (guest only)
    this.isHost      = false;
    this.myPeerId    = null;
    this.onMessage   = null;  // function(senderId, msg)
    this.onPeerJoin  = null;  // function(peerId)
    this.onPeerLeave = null;  // function(peerId)
    this.onReady     = null;  // function(peerId)
    this.onError     = null;  // function(err)
  }

  /** Load PeerJS from CDN dynamically */
  _loadPeerJS() {
    return new Promise((res, rej) => {
      if (window.Peer) { res(); return; }
      const s = document.createElement('script');
      s.src = 'https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js';
      s.onload  = res;
      s.onerror = rej;
      document.head.appendChild(s);
    });
  }

  async createHost(roomCode) {
    await this._loadPeerJS();
    this.isHost = true;
    const peerId = 'dg-' + roomCode;
    this.peer = new Peer(peerId, {
      config: {
        iceServers: [
          { urls: 'stun:stun.l.google.com:19302' },
          { urls: 'stun:stun1.l.google.com:19302' },
          { urls: 'stun:stun2.l.google.com:19302' },
          { urls: 'stun:global.stun.twilio.com:3478' }
        ]
      }
    });

    this.peer.on('open', id => {
      this.myPeerId = id;
      this._updateStatus('green', `Hosting room. Code: ${roomCode}`);
      if (this.onReady) this.onReady(id);
    });

    this.peer.on('connection', conn => {
      conn.on('open', () => {
        this.connections[conn.peer] = conn;
        this._setupConn(conn);
        if (this.onPeerJoin) this.onPeerJoin(conn.peer);
        this._updateStatus('green', `${Object.keys(this.connections).length} peer(s) connected`);
      });
      conn.on('error', err => console.warn('Conn error:', err));
    });

    this.peer.on('error', err => {
      console.error('Peer error:', err);
      this._updateStatus('red', `Error: ${err.type}`);
      if (this.onError) this.onError(err);
    });
  }

  async joinHost(roomCode) {
    await this._loadPeerJS();
    this.isHost = false;
    const hostPeerId = 'dg-' + roomCode;

    this.peer = new Peer(null, {
      config: {
        iceServers: [
          { urls: 'stun:stun.l.google.com:19302' },
          { urls: 'stun:stun1.l.google.com:19302' }
        ]
      }
    });

    this.peer.on('open', id => {
      this.myPeerId = id;
      this._updateStatus('yellow', 'Connecting to host…');
      this.hostConn = this.peer.connect(hostPeerId, { reliable: true });

      this.hostConn.on('open', () => {
        this._setupConn(this.hostConn);
        this._updateStatus('green', 'Connected to host!');
        if (this.onPeerJoin) this.onPeerJoin(hostPeerId);
      });

      this.hostConn.on('error', err => {
        this._updateStatus('red', 'Connection failed');
        if (this.onError) this.onError(err);
      });

      this.hostConn.on('close', () => {
        this._updateStatus('red', 'Disconnected from host');
        if (this.onPeerLeave) this.onPeerLeave(hostPeerId);
      });
    });

    this.peer.on('error', err => {
      console.error('Peer error:', err);
      let msg = `Error: ${err.type}`;
      if (err.type === 'peer-unavailable') msg = 'Room not found! Check the code.';
      this._updateStatus('red', msg);
      if (this.onError) this.onError(err);
    });
  }

  _setupConn(conn) {
    conn.on('data', data => {
      if (this.onMessage) this.onMessage(conn.peer, data);
    });
    conn.on('close', () => {
      if (this.isHost) {
        delete this.connections[conn.peer];
        this._updateStatus('green', `${Object.keys(this.connections).length} peer(s) connected`);
      }
      if (this.onPeerLeave) this.onPeerLeave(conn.peer);
    });
  }

  /** Host sends to all guests */
  broadcast(msg, excludeId = null) {
    const data = typeof msg === 'string' ? msg : JSON.stringify(msg);
    Object.entries(this.connections).forEach(([id, conn]) => {
      if (id !== excludeId && conn.open) {
        try { conn.send(data); } catch(e) {}
      }
    });
  }

  /** Guest sends to host */
  sendToHost(msg) {
    const data = typeof msg === 'string' ? msg : JSON.stringify(msg);
    if (this.hostConn && this.hostConn.open) {
      try { this.hostConn.send(data); } catch(e) {}
    }
  }

  /** Send to a specific peer (host only) */
  sendTo(peerId, msg) {
    const data = typeof msg === 'string' ? msg : JSON.stringify(msg);
    const conn = this.connections[peerId];
    if (conn && conn.open) {
      try { conn.send(data); } catch(e) {}
    }
  }

  _updateStatus(color, text) {
    const dot  = document.getElementById('status-dot');
    const span = document.getElementById('status-text');
    if (dot)  { dot.className  = `dot dot-${color}`; }
    if (span) { span.textContent = text; }
  }

  destroy() {
    if (this.peer) { this.peer.destroy(); this.peer = null; }
    this.connections = {};
    this.hostConn   = null;
  }
}

/* ════════════════════════════════════════════════════════════
   GAME STATE
════════════════════════════════════════════════════════════ */
const State = {
  // Identity
  myNickname : '',
  myPeerId   : '',
  roomCode   : '',
  isHost     : false,

  // Lobby
  players    : [],   // [{peerId, nickname, score, avatarColor, isHost}]
  settings   : { rounds: 3, time: 80, wordpack: 'default' },

  // Game
  phase           : 'lobby',  // lobby | word-select | drawing | round-end | game-over
  currentRound    : 0,
  drawerPeerId    : '',
  currentWord     : '',
  wordHint        : '',       // dashes + revealed letters
  revealedIndices : new Set(),
  timerMax        : 80,
  timerLeft       : 80,
  timerInterval   : null,
  hintInterval    : null,
  wordChoices     : [],
  guessedPlayers  : new Set(), // peerIds who guessed correctly this round
  roundScores     : {},        // peerId → points gained this round
  drawOrder       : [],        // ordered list of peerIds for drawing rotation
  drawOrderIdx    : 0,
  totalRounds     : 3,
};

/* ════════════════════════════════════════════════════════════
   MESSAGE TYPES (P2P protocol)
════════════════════════════════════════════════════════════ */
const MSG = {
  // Lobby
  PLAYER_JOIN       : 'PLAYER_JOIN',
  PLAYER_LIST       : 'PLAYER_LIST',
  PLAYER_LEAVE      : 'PLAYER_LEAVE',
  KICK              : 'KICK',
  SETTINGS_UPDATE   : 'SETTINGS_UPDATE',

  // Game flow
  GAME_START        : 'GAME_START',
  WORD_CHOICES      : 'WORD_CHOICES',     // host → specific drawer
  WORD_SELECTED     : 'WORD_SELECTED',    // drawer → host → all
  ROUND_START       : 'ROUND_START',      // host → all
  TURN_START        : 'TURN_START',       // host → all
  TURN_END          : 'TURN_END',         // host → all
  ROUND_END         : 'ROUND_END',        // host → all
  GAME_OVER         : 'GAME_OVER',        // host → all

  // Drawing
  DRAW_EVENT        : 'DRAW_EVENT',

  // Chat / Guessing
  CHAT_MSG          : 'CHAT_MSG',
  GUESS_ATTEMPT     : 'GUESS_ATTEMPT',
  GUESS_CORRECT     : 'GUESS_CORRECT',
  GUESS_CLOSE       : 'GUESS_CLOSE',
  HINT_UPDATE       : 'HINT_UPDATE',

  // Timer
  TIMER_SYNC        : 'TIMER_SYNC',
};

/* ════════════════════════════════════════════════════════════
   MAIN GAME CONTROLLER
════════════════════════════════════════════════════════════ */
class Game {
  constructor() {
    this.net    = new P2PNetwork();
    this.engine = null; // DrawingEngine, created when game starts
    this._initUI();
  }

  /* ─── UI INITIALIZATION ──────────────────────────────── */
  _initUI() {
    // Home screen
    document.getElementById('btn-create-room').addEventListener('click', () => this._createRoom());
    document.getElementById('btn-join-room').addEventListener('click',   () => this._joinRoom());
    document.getElementById('input-room-code').addEventListener('keydown', e => {
      if (e.key === 'Enter') this._joinRoom();
    });
    document.getElementById('input-nickname').addEventListener('keydown', e => {
      if (e.key === 'Enter') this._createRoom();
    });

    // Lobby
    document.getElementById('btn-copy-code').addEventListener('click', () => {
      navigator.clipboard?.writeText(State.roomCode).then(() => toast('Room code copied!', 'success'));
    });
    document.getElementById('btn-start-game').addEventListener('click', () => this._hostStartGame());

    // Settings (host only)
    ['setting-rounds','setting-time','setting-wordpack'].forEach(id => {
      document.getElementById(id).addEventListener('change', () => this._hostUpdateSettings());
    });

    // Drawing toolbar
    this._buildColorPalette();
    document.getElementById('tool-brush').addEventListener('click',  () => this._setTool('brush'));
    document.getElementById('tool-eraser').addEventListener('click', () => this._setTool('eraser'));
    document.getElementById('tool-fill').addEventListener('click',   () => this._setTool('fill'));
    document.getElementById('tool-clear').addEventListener('click',  () => {
      this.engine?.clear(true);
      this._send({ type: MSG.DRAW_EVENT, event: { type: 'clear' } });
    });

    document.getElementById('brush-size').addEventListener('input', e => {
      const s = +e.target.value;
      this.engine?.setSize(s);
      const prev = document.getElementById('brush-preview');
      const size = Math.max(8, Math.min(s, 28));
      prev.style.width  = size + 'px';
      prev.style.height = size + 'px';
    });

    document.getElementById('custom-color').addEventListener('input', e => {
      this._selectColor(e.target.value);
    });

    // Chat
    document.getElementById('btn-send-chat').addEventListener('click', () => this._sendChat());
    document.getElementById('chat-input').addEventListener('keydown', e => {
      if (e.key === 'Enter') this._sendChat();
    });

    // Game over buttons
    document.getElementById('btn-play-again').addEventListener('click', () => {
      if (State.isHost) this._hostStartGame();
      else toast('Only the host can start a new game.', 'warning');
    });
    document.getElementById('btn-go-home').addEventListener('click', () => {
      this.net.destroy();
      location.reload();
    });

    // Cheat modal close
    document.getElementById('cheat-close').addEventListener('click', () => {
      document.getElementById('cheat-modal').style.display = 'none';
    });
  }

  _buildColorPalette() {
    const palette = document.getElementById('colors-palette');
    palette.innerHTML = '';
    PALETTE_COLORS.forEach((c, i) => {
      const sw = document.createElement('div');
      sw.className = 'color-swatch' + (i === 0 ? ' active' : '');
      sw.style.background = c;
      sw.title = c;
      sw.addEventListener('click', () => this._selectColor(c));
      palette.appendChild(sw);
    });
  }

  _selectColor(color) {
    document.querySelectorAll('.color-swatch').forEach(s => s.classList.remove('active'));
    // Try to find matching swatch
    const sw = [...document.querySelectorAll('.color-swatch')].find(s => s.style.background === this._hexToRgb(color) || s.style.background === color);
    if (sw) sw.classList.add('active');
    this.engine?.setColor(color);
    this.engine?.setTool('brush');
    document.getElementById('tool-brush').classList.add('active');
    document.getElementById('tool-eraser').classList.remove('active');
    document.getElementById('tool-fill').classList.remove('active');
  }

  _hexToRgb(hex) {
    // browser normalizes color strings; try to match
    const c = document.createElement('canvas').getContext('2d');
    c.fillStyle = hex;
    return c.fillStyle;
  }

  _setTool(tool) {
    if (!this.engine) return;
    this.engine.setTool(tool);
    document.querySelectorAll('.tool-btn').forEach(b => b.classList.remove('active'));
    document.getElementById('tool-' + tool).classList.add('active');
    document.getElementById('drawing-canvas').className = tool === 'eraser' ? 'eraser-cursor' : '';
    if (tool === 'brush' || tool === 'fill') {
      document.getElementById('drawing-canvas').classList.add('my-turn');
    }
  }

  /* ─── ROOM CREATION ──────────────────────────────────── */
  async _createRoom() {
    const nick = document.getElementById('input-nickname').value.trim();
    if (!nick) { toast('Please enter a nickname!', 'error'); return; }

    State.myNickname = nick;
    State.isHost     = true;
    State.roomCode   = genRoomCode();

    document.getElementById('display-room-code').textContent = State.roomCode;
    document.getElementById('host-controls').style.display  = 'block';
    document.getElementById('guest-waiting').style.display  = 'none';
    showScreen('screen-lobby');

    // Setup network
    this.net.isHost = true;
    this.net.onReady = peerId => {
      State.myPeerId = peerId;
      this._addPlayer({ peerId, nickname: nick, score: 0, avatarColor: AVATAR_COLORS[0], isHost: true });
      this._refreshLobbyUI();
    };
    this.net.onPeerJoin  = peerId => { /* handled in message handler */ };
    this.net.onPeerLeave = peerId => this._handlePeerLeave(peerId);
    this.net.onMessage   = (senderId, raw) => this._handleMessage(senderId, this._parse(raw));
    this.net.onError     = err => toast(`Network error: ${err.type}`, 'error');

    await this.net.createHost(State.roomCode);
  }

  /* ─── ROOM JOINING ───────────────────────────────────── */
  async _joinRoom() {
    const nick = document.getElementById('input-nickname').value.trim();
    const code = document.getElementById('input-room-code').value.trim().toUpperCase();
    if (!nick) { toast('Please enter a nickname!', 'error'); return; }
    if (!code || code.length < 4) { toast('Please enter a valid room code!', 'error'); return; }

    State.myNickname = nick;
    State.isHost     = false;
    State.roomCode   = code;

    document.getElementById('display-room-code').textContent = code;
    document.getElementById('host-controls').style.display   = 'none';
    document.getElementById('guest-waiting').style.display   = 'block';
    showScreen('screen-lobby');

    this.net.onReady     = () => {};
    this.net.onPeerJoin  = peerId => {
      // Connected to host – introduce ourselves
      State.myPeerId = this.net.myPeerId;
      const myInfo = { peerId: State.myPeerId, nickname: nick, score: 0, avatarColor: AVATAR_COLORS[Math.floor(Math.random()*AVATAR_COLORS.length)], isHost: false };
      this.net.sendToHost({ type: MSG.PLAYER_JOIN, player: myInfo });
    };
    this.net.onPeerLeave = peerId => this._handlePeerLeave(peerId);
    this.net.onMessage   = (senderId, raw) => this._handleMessage(senderId, this._parse(raw));
    this.net.onError     = err => toast(`Connection error: ${err.type}`, 'error');

    await this.net.joinHost(code);
  }

  _parse(raw) {
    try { return typeof raw === 'string' ? JSON.parse(raw) : raw; }
    catch(e) { return raw; }
  }

  /* ─── PLAYER MANAGEMENT ──────────────────────────────── */
  _addPlayer(p) {
    if (!State.players.find(x => x.peerId === p.peerId)) {
      State.players.push(p);
    }
  }

  _removePlayer(peerId) {
    State.players = State.players.filter(p => p.peerId !== peerId);
  }

  _getPlayer(peerId) {
    return State.players.find(p => p.peerId === peerId);
  }

  _handlePeerLeave(peerId) {
    const p = this._getPlayer(peerId);
    if (p) {
      this._removePlayer(peerId);
      this._addChatMsg({ sender: '🔴 System', text: `${p.nickname} left the game.`, type: 'system' });
      sfx.leave();
      if (State.isHost) {
        this.net.broadcast({ type: MSG.PLAYER_LEAVE, peerId });
        this._refreshLobbyUI();
        this._refreshGamePlayerList();
        // If drawer left during game, skip their turn
        if (State.phase === 'drawing' && State.drawerPeerId === peerId) {
          this._hostEndTurn(true);
        }
      }
    }
  }

  /* ─── MESSAGE HANDLER ────────────────────────────────── */
  _handleMessage(senderId, msg) {
    if (!msg || !msg.type) return;

    switch(msg.type) {

      /* HOST receives join request from new guest */
      case MSG.PLAYER_JOIN: {
        if (!State.isHost) break;
        const p = msg.player;
        p.peerId = senderId; // trust the actual connection ID
        this._addPlayer(p);
        sfx.join();
        // Send current player list to everyone
        this.net.broadcast({ type: MSG.PLAYER_LIST, players: State.players, settings: State.settings });
        // If game is running, catch them up
        if (State.phase !== 'lobby') {
          this.net.sendTo(senderId, { type: MSG.PLAYER_LIST, players: State.players, settings: State.settings });
        }
        this._refreshLobbyUI();
        this._addChatMsg({ sender: '🟢 System', text: `${p.nickname} joined!`, type: 'system' });
        break;
      }

      /* ALL receive updated player list */
      case MSG.PLAYER_LIST: {
        State.players  = msg.players;
        State.settings = msg.settings || State.settings;
        this._refreshLobbyUI();
        this._refreshGamePlayerList();
        break;
      }

      /* ALL receive player leave */
      case MSG.PLAYER_LEAVE: {
        if (!State.isHost) {
          const p = this._getPlayer(msg.peerId);
          if (p) {
            this._removePlayer(msg.peerId);
            this._addChatMsg({ sender: '🔴 System', text: `${p.nickname} left.`, type: 'system' });
            sfx.leave();
            this._refreshLobbyUI();
            this._refreshGamePlayerList();
          }
        }
        break;
      }

      /* HOST receives settings change (not used – host controls settings) */
      case MSG.SETTINGS_UPDATE: {
        if (State.isHost) {
          State.settings = msg.settings;
          this.net.broadcast({ type: MSG.PLAYER_LIST, players: State.players, settings: State.settings });
          this._refreshLobbyUI();
        }
        break;
      }

      /* ALL receive KICK */
      case MSG.KICK: {
        if (msg.peerId === State.myPeerId) {
          toast('You were kicked by the host!', 'error');
          setTimeout(() => location.reload(), 1500);
        }
        if (State.isHost) {
          this._removePlayer(msg.peerId);
          this.net.broadcast({ type: MSG.PLAYER_LIST, players: State.players, settings: State.settings });
        }
        break;
      }

      /* ALL receive game start */
      case MSG.GAME_START: {
        State.settings   = msg.settings;
        State.players    = msg.players;
        State.drawOrder  = msg.drawOrder;
        State.totalRounds= msg.totalRounds;
        State.currentRound = 0;
        State.players.forEach(p => { p.score = 0; });
        this._initGameScreen();
        showScreen('screen-game');
        sfx.newRound();
        break;
      }

      /* DRAWER receives their word choices */
      case MSG.WORD_CHOICES: {
        State.wordChoices = msg.choices;
        this._showWordSelect(msg.choices);
        break;
      }

      /* HOST receives word choice from drawer */
      case MSG.WORD_SELECTED: {
        if (!State.isHost) break;
        State.currentWord = msg.word;
        this._hostStartDrawingPhase(msg.word);
        break;
      }

      /* ALL receive turn start */
      case MSG.TURN_START: {
        State.drawerPeerId    = msg.drawerPeerId;
        State.timerMax        = msg.timerMax;
        State.timerLeft       = msg.timerMax;
        State.currentRound    = msg.round;
        State.guessedPlayers  = new Set();
        State.revealedIndices = new Set();
        State.wordHint        = msg.wordHint; // dashes

        document.getElementById('current-round').textContent = msg.round;
        document.getElementById('total-rounds').textContent  = State.totalRounds;

        this._updateWordDisplay(msg.wordHint);
        this._clearCanvas();
        this._refreshGamePlayerList();
        this._hideCanvasOverlay();

        // Enable/disable drawing
        if (State.myPeerId === State.drawerPeerId) {
          this.engine.enable();
          document.getElementById('drawer-toolbar').style.display = 'flex';
          document.getElementById('chat-input').disabled = true;
          document.getElementById('chat-input').placeholder = 'You are drawing!';
          document.getElementById('btn-send-chat').disabled = true;
          this._addChatMsg({ sender: '🎨 System', text: `Your word is: ${State.currentWord}`, type: 'system' });
        } else {
          this.engine.disable();
          document.getElementById('drawer-toolbar').style.display = 'none';
          document.getElementById('chat-input').disabled = false;
          document.getElementById('chat-input').placeholder = 'Type your guess…';
          document.getElementById('btn-send-chat').disabled = false;
          const drawerName = this._getPlayer(State.drawerPeerId)?.nickname || 'Someone';
          this._addChatMsg({ sender: '✏️ System', text: `${drawerName} is drawing!`, type: 'system' });
        }

        // Sync timer display
        this._startLocalTimer(State.timerMax);
        sfx.newRound();
        break;
      }

      /* ALL receive timer sync */
      case MSG.TIMER_SYNC: {
        State.timerLeft = msg.timeLeft;
        this._updateTimerUI(msg.timeLeft, State.timerMax);
        break;
      }

      /* ALL receive hint update */
      case MSG.HINT_UPDATE: {
        State.wordHint = msg.hint;
        this._updateWordDisplay(msg.hint);
        break;
      }

      /* ALL receive a draw event */
      case MSG.DRAW_EVENT: {
        if (this.engine && State.myPeerId !== State.drawerPeerId) {
          this.engine.replayEvent(msg.event);
        }
        // Host rebroadcasts to everyone else
        if (State.isHost) {
          this.net.broadcast({ type: MSG.DRAW_EVENT, event: msg.event }, senderId);
        }
        break;
      }

      /* HOST receives a guess attempt */
      case MSG.GUESS_ATTEMPT: {
        if (!State.isHost) break;
        this._hostHandleGuess(senderId, msg.text);
        break;
      }

      /* ALL receive correct guess notification */
      case MSG.GUESS_CORRECT: {
        const p = this._getPlayer(msg.peerId);
        if (p) {
          p.score = msg.newScore;
          State.guessedPlayers.add(msg.peerId);
          this._addChatMsg({ sender: `✅ ${p.nickname}`, text: 'guessed the word!', type: 'correct' });
          this._refreshGamePlayerList();
          if (msg.peerId === State.myPeerId) {
            sfx.correct();
            toast('🎉 Correct! +' + msg.points + ' points!', 'success', 3000);
          } else {
            sfx.correct();
          }
        }
        break;
      }

      /* ALL receive close guess notification */
      case MSG.GUESS_CLOSE: {
        if (msg.peerId === State.myPeerId) {
          this._addChatMsg({ sender: '🔥 System', text: `"${msg.text}" is very close!`, type: 'close-guess' });
        }
        break;
      }

      /* ALL receive a chat message */
      case MSG.CHAT_MSG: {
        this._addChatMsg({ sender: msg.sender, text: msg.text, type: 'normal' });
        break;
      }

      /* ALL receive turn end */
      case MSG.TURN_END: {
        State.currentWord = msg.word; // reveal word to all
        this._stopTimers();
        this._updateWordDisplay(msg.word.toUpperCase());
        this.engine.disable();
        document.getElementById('drawer-toolbar').style.display = 'none';
        document.getElementById('chat-input').disabled = false;
        document.getElementById('chat-input').placeholder = 'Type your guess…';
        document.getElementById('btn-send-chat').disabled = false;

        // Update scores
        if (msg.scores) {
          msg.scores.forEach(({ peerId, newScore }) => {
            const p = this._getPlayer(peerId);
            if (p) p.score = newScore;
          });
        }
        this._refreshGamePlayerList();
        break;
      }

      /* ALL receive round end */
      case MSG.ROUND_END: {
        this._stopTimers();
        State.currentRound = msg.round;

        // Apply score updates
        if (msg.scores) {
          msg.scores.forEach(({ peerId, newScore }) => {
            const p = this._getPlayer(peerId);
            if (p) p.score = newScore;
          });
        }

        this._showRoundEnd(msg.word, msg.roundScores, msg.nextIn);
        sfx.newRound();
        break;
      }

      /* ALL receive game over */
      case MSG.GAME_OVER: {
        this._stopTimers();
        if (msg.scores) {
          msg.scores.forEach(({ peerId, newScore }) => {
            const p = this._getPlayer(peerId);
            if (p) p.score = newScore;
          });
        }
        this._showGameOver();
        sfx.gameOver();
        break;
      }
    }
  }

  /* ─── HOST: LOBBY SETTINGS ───────────────────────────── */
  _hostUpdateSettings() {
    if (!State.isHost) return;
    State.settings = {
      rounds:   +document.getElementById('setting-rounds').value,
      time:     +document.getElementById('setting-time').value,
      wordpack: document.getElementById('setting-wordpack').value,
    };
    this.net.broadcast({ type: MSG.PLAYER_LIST, players: State.players, settings: State.settings });
  }

  /* ─── HOST: START GAME ───────────────────────────────── */
  _hostStartGame() {
    if (!State.isHost) return;
    if (State.players.length < 2) { toast('Need at least 2 players!', 'warning'); return; }

    State.settings = {
      rounds:   +document.getElementById('setting-rounds').value,
      time:     +document.getElementById('setting-time').value,
      wordpack: document.getElementById('setting-wordpack').value,
    };

    State.totalRounds  = State.settings.rounds;
    State.currentRound = 0;
    State.players.forEach(p => { p.score = 0; });

    // Randomize draw order
    State.drawOrder    = [...State.players.map(p => p.peerId)].sort(() => Math.random() - 0.5);
    State.drawOrderIdx = 0;

    const startMsg = {
      type       : MSG.GAME_START,
      settings   : State.settings,
      players    : State.players,
      drawOrder  : State.drawOrder,
      totalRounds: State.totalRounds
    };
    this.net.broadcast(startMsg);
    this._handleMessage(State.myPeerId, startMsg);
  }

  /* ─── INIT GAME SCREEN ───────────────────────────────── */
  _initGameScreen() {
    State.phase = 'drawing';
    showScreen('screen-game');

    // Create drawing engine if needed
    if (!this.engine) {
      this.engine = new DrawingEngine(document.getElementById('drawing-canvas'));
      this.engine.onDraw = (ev) => {
        // Drawer sends draw events to host (or host broadcasts directly)
        const msg = { type: MSG.DRAW_EVENT, event: ev };
        if (State.isHost) {
          // rebroadcast to guests
          this.net.broadcast(msg);
        } else {
          this.net.sendToHost(msg);
        }
      };
    }

    this.engine.disable();
    this.engine.clear(false);
    this._refreshGamePlayerList();

    // Start first turn (host only)
    if (State.isHost) {
      setTimeout(() => this._hostNextTurn(), 1000);
    }
  }

  /* ─── HOST: NEXT TURN ────────────────────────────────── */
  _hostNextTurn() {
    if (!State.isHost) return;

    const totalTurns = State.drawOrder.length;
    // Check if all players drew this round
    if (State.drawOrderIdx >= totalTurns) {
      State.currentRound++;
      State.drawOrderIdx = 0;
      // Check if game over
      if (State.currentRound > State.totalRounds) {
        this._hostEndGame();
        return;
      }
    }

    const drawerPeerId = State.drawOrder[State.drawOrderIdx];
    State.drawOrderIdx++;
    State.drawerPeerId = drawerPeerId;
    State.guessedPlayers = new Set();
    State.revealedIndices = new Set();
    State.roundScores = {};

    // Pick 3 word choices
    const pack = WORD_LISTS[State.settings.wordpack] || WORD_LISTS.default;
    const choices = getRandom(pack, 3);

    // Send choices to drawer
    const choicesMsg = { type: MSG.WORD_CHOICES, choices };
    if (drawerPeerId === State.myPeerId) {
      // host is drawer
      this._handleMessage(State.myPeerId, choicesMsg);
    } else {
      this.net.sendTo(drawerPeerId, choicesMsg);
    }

    // After 12s if no word chosen, auto-pick
    this._wordSelectTimer = setTimeout(() => {
      if (State.phase === 'word-select' || !State.currentWord) {
        State.currentWord = choices[0];
        this._hostStartDrawingPhase(choices[0]);
      }
    }, 12000);
  }

  /* ─── HOST: WORD SELECTED → START DRAWING ────────────── */
  _hostStartDrawingPhase(word) {
    clearTimeout(this._wordSelectTimer);
    State.currentWord = word;
    State.phase       = 'drawing';

    const wordHint = word.split('').map(c => c === ' ' ? ' ' : '_').join(' ');
    State.wordHint = wordHint;
    State.timerMax = State.settings.time;
    State.timerLeft= State.settings.time;

    const turnMsg = {
      type        : MSG.TURN_START,
      drawerPeerId: State.drawerPeerId,
      wordHint,
      timerMax    : State.timerMax,
      round       : State.currentRound + 1 > State.totalRounds ? State.totalRounds : State.currentRound + 1,
    };
    this.net.broadcast(turnMsg);
    this._handleMessage(State.myPeerId, turnMsg);

    // Host manages timer and hints
    this._hostRunTimer();
    this._hostRunHints();
  }

  /* ─── HOST: TIMER ────────────────────────────────────── */
  _hostRunTimer() {
    this._stopTimers();
    let t = State.timerMax;
    State.timerInterval = setInterval(() => {
      t--;
      State.timerLeft = t;
      // Sync every 5 seconds or last 10
      if (t % 5 === 0 || t <= 10) {
        const syncMsg = { type: MSG.TIMER_SYNC, timeLeft: t };
        this.net.broadcast(syncMsg);
        this._handleMessage(State.myPeerId, syncMsg);
      }
      if (t <= 0) this._hostEndTurn(false);
    }, 1000);
  }

  /* ─── HOST: HINT REVEAL ─────────────────────────────── */
  _hostRunHints() {
    const word = State.currentWord;
    const revealCount = Math.floor(word.replace(/ /g,'').length * 0.4);
    const revealTimes = [];
    const totalTime   = State.timerMax;

    // Schedule reveals at ~40%, 60%, 75% of time elapsed
    const checkpoints = [0.4, 0.6, 0.75].slice(0, Math.min(revealCount, 3));
    checkpoints.forEach(cp => revealTimes.push(Math.floor(totalTime * cp)));

    State.hintInterval = setInterval(() => {
      const elapsed = State.timerMax - State.timerLeft;
      revealTimes.forEach((rt, ri) => {
        if (elapsed >= rt && !State.revealedIndices.has(`h${ri}`)) {
          State.revealedIndices.add(`h${ri}`);
          // Pick a random unrevealed letter index
          const letters = [];
          for (let i = 0; i < word.length; i++) {
            if (word[i] !== ' ' && !State.revealedIndices.has(i)) letters.push(i);
          }
          if (letters.length > 0) {
            const idx = letters[Math.floor(Math.random() * letters.length)];
            State.revealedIndices.add(idx);
            // Build updated hint
            const hint = word.split('').map((c, i) =>
              c === ' ' ? ' ' : State.revealedIndices.has(i) ? c : '_'
            ).join(' ');
            State.wordHint = hint;
            const hintMsg = { type: MSG.HINT_UPDATE, hint };
            this.net.broadcast(hintMsg);
            this._handleMessage(State.myPeerId, hintMsg);
          }
        }
      });
    }, 1000);
  }

  /* ─── HOST: HANDLE GUESS ──────────────────────────────── */
  _hostHandleGuess(guesserPeerId, text) {
    if (State.phase !== 'drawing') return;
    if (guesserPeerId === State.drawerPeerId) return;
    if (State.guessedPlayers.has(guesserPeerId)) return;

    const guess = text.toLowerCase().trim();
    const word  = State.currentWord.toLowerCase().trim();

    // Broadcast the guess as chat to all (masked if correct)
    const guesser = this._getPlayer(guesserPeerId);
    const sender  = guesser?.nickname || 'Someone';

    if (guess === word) {
      // Correct!
      State.guessedPlayers.add(guesserPeerId);

      // Score formula: more time left = more points, first guesser = bonus
      const timeBonus   = Math.floor((State.timerLeft / State.timerMax) * 700) + 100;
      const orderBonus  = (State.guessedPlayers.size === 1) ? 200 : 0;
      const points      = timeBonus + orderBonus;

      const gp = this._getPlayer(guesserPeerId);
      if (gp) gp.score += points;

      // Drawer also gets points per correct guesser
      const drawerP = this._getPlayer(State.drawerPeerId);
      const drawerPts = 50;
      if (drawerP) drawerP.score += drawerPts;

      State.roundScores[guesserPeerId] = (State.roundScores[guesserPeerId] || 0) + points;
      State.roundScores[State.drawerPeerId] = (State.roundScores[State.drawerPeerId] || 0) + drawerPts;

      const correctMsg = {
        type    : MSG.GUESS_CORRECT,
        peerId  : guesserPeerId,
        points,
        newScore: gp?.score || 0
      };
      this.net.broadcast(correctMsg);
      this._handleMessage(State.myPeerId, correctMsg);

      // Update drawer score display
      const drawerScoreMsg = { type: MSG.GUESS_CORRECT, peerId: State.drawerPeerId, points: drawerPts, newScore: drawerP?.score || 0 };
      this.net.broadcast(drawerScoreMsg);
      this._handleMessage(State.myPeerId, drawerScoreMsg);

      // If everyone guessed, end turn
      const nonDrawers = State.players.filter(p => p.peerId !== State.drawerPeerId);
      if (State.guessedPlayers.size >= nonDrawers.length) {
        setTimeout(() => this._hostEndTurn(false), 1500);
      }
    } else if (isCloseGuess(guess, word)) {
      // Close guess – send only to that player
      const closeMsg = { type: MSG.GUESS_CLOSE, peerId: guesserPeerId, text };
      if (guesserPeerId === State.myPeerId) {
        this._handleMessage(State.myPeerId, closeMsg);
      } else {
        this.net.sendTo(guesserPeerId, closeMsg);
      }
      // Broadcast the chat message (visible to all)
      const chatMsg = { type: MSG.CHAT_MSG, sender, text: '🤔 Almost…' };
      this.net.broadcast(chatMsg);
      this._handleMessage(State.myPeerId, chatMsg);
    } else {
      // Wrong – broadcast as normal chat
      const chatMsg = { type: MSG.CHAT_MSG, sender, text };
      this.net.broadcast(chatMsg, guesserPeerId);
      this._handleMessage(State.myPeerId, chatMsg);
      // Also show to sender
      if (guesserPeerId !== State.myPeerId) {
        this.net.sendTo(guesserPeerId, chatMsg);
      }
    }
  }

  /* ─── HOST: END TURN ─────────────────────────────────── */
  _hostEndTurn(skipped) {
    this._stopTimers();
    State.phase = 'turn-end';

    const scores = State.players.map(p => ({ peerId: p.peerId, newScore: p.score }));
    const turnEndMsg = {
      type  : MSG.TURN_END,
      word  : State.currentWord,
      scores,
      skipped
    };
    this.net.broadcast(turnEndMsg);
    this._handleMessage(State.myPeerId, turnEndMsg);

    // After 3s check if round is done
    setTimeout(() => {
      const isRoundDone = State.drawOrderIdx >= State.drawOrder.length;
      if (isRoundDone) {
        State.currentRound++;
        const roundNum = State.currentRound;
        if (roundNum > State.totalRounds) {
          this._hostEndGame();
        } else {
          State.drawOrderIdx = 0;
          this._hostShowRoundEnd(roundNum - 1);
        }
      } else {
        // More turns in this round
        setTimeout(() => this._hostNextTurn(), 2000);
      }
    }, 3500);
  }

  /* ─── HOST: ROUND END ────────────────────────────────── */
  _hostShowRoundEnd(completedRound) {
    const scores = State.players.map(p => ({ peerId: p.peerId, newScore: p.score }));
    const roundEndMsg = {
      type       : MSG.ROUND_END,
      round      : completedRound,
      word       : State.currentWord,
      scores,
      roundScores: State.roundScores,
      nextIn     : 8
    };
    this.net.broadcast(roundEndMsg);
    this._handleMessage(State.myPeerId, roundEndMsg);

    State.roundScores = {};
    setTimeout(() => {
      if (State.isHost) this._hostNextTurn();
    }, 8500);
  }

  /* ─── HOST: GAME OVER ────────────────────────────────── */
  _hostEndGame() {
    State.phase = 'game-over';
    const scores = State.players.map(p => ({ peerId: p.peerId, newScore: p.score }));
    const gameOverMsg = { type: MSG.GAME_OVER, scores };
    this.net.broadcast(gameOverMsg);
    this._handleMessage(State.myPeerId, gameOverMsg);
  }

  /* ─── WORD SELECTION (drawer) ────────────────────────── */
  _showWordSelect(choices) {
    State.phase = 'word-select';
    State.currentWord = '';
    showScreen('screen-word-select');

    const container = document.getElementById('word-choices');
    container.innerHTML = '';
    choices.forEach(word => {
      const btn = document.createElement('button');
      btn.className = 'word-choice-btn';
      btn.textContent = word;
      btn.addEventListener('click', () => {
        State.currentWord = word;
        clearInterval(this._wsTimer);
        if (State.isHost) {
          this._hostStartDrawingPhase(word);
        } else {
          this.net.sendToHost({ type: MSG.WORD_SELECTED, word });
        }
        showScreen('screen-game');
      });
      container.appendChild(btn);
    });

    // Countdown
    let t = 10;
    document.getElementById('word-select-timer').textContent = t;
    this._wsTimer = setInterval(() => {
      t--;
      document.getElementById('word-select-timer').textContent = t;
      if (t <= 0) {
        clearInterval(this._wsTimer);
        // Auto pick first
        choices[0] && container.querySelector('.word-choice-btn')?.click();
      }
    }, 1000);
  }

  /* ─── CHAT ───────────────────────────────────────────── */
  _sendChat() {
    const input = document.getElementById('chat-input');
    const text  = input.value.trim();
    if (!text) return;
    input.value = '';

    // ── CHEAT CODES ──
    if (text.toLowerCase() === '!showword' || text.toLowerCase() === '!cheat') {
      this._triggerCheat();
      return;
    }
    if (text.toLowerCase() === '!hint') {
      this._triggerHintCheat();
      return;
    }
    if (text.toLowerCase() === '!score') {
      this._triggerScoreCheat();
      return;
    }

    // If it's the guesser's turn and NOT drawing
    if (State.phase === 'drawing' && State.myPeerId !== State.drawerPeerId) {
      // Send as guess attempt to host
      const msg = { type: MSG.GUESS_ATTEMPT, text };
      if (State.isHost) {
        this._hostHandleGuess(State.myPeerId, text);
      } else {
        this.net.sendToHost(msg);
      }
    } else if (State.phase === 'drawing' && State.myPeerId === State.drawerPeerId) {
      // Drawer can't guess; show local hint to self only
      this._addChatMsg({ sender: '✏️ You', text: '(You are drawing – can\'t guess!)', type: 'system' });
    } else {
      // Out-of-round chat
      const chatMsg = { type: MSG.CHAT_MSG, sender: State.myNickname, text };
      if (State.isHost) {
        this.net.broadcast(chatMsg);
        this._handleMessage(State.myPeerId, chatMsg);
      } else {
        this.net.sendToHost({ type: MSG.GUESS_ATTEMPT, text: `__chat__${text}` });
        this._addChatMsg({ sender: State.myNickname, text, type: 'normal' });
      }
    }
  }

  _addChatMsg({ sender, text, type = 'normal' }) {
    const box = document.getElementById('chat-messages');
    const el  = document.createElement('div');
    el.className = `chat-msg ${type}`;
    el.innerHTML = `<span class="msg-sender">${sender}:</span> ${this._escHtml(text)}`;
    box.appendChild(el);
    box.scrollTop = box.scrollHeight;
  }

  _escHtml(s) {
    return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  }

  /* ─── CHEAT CODES ────────────────────────────────────── */
  _triggerCheat() {
    const word = State.currentWord;
    if (!word) {
      toast('No active word right now!', 'warning');
      return;
    }
    document.getElementById('cheat-word-display').textContent = word.toUpperCase();
    document.getElementById('cheat-modal').style.display = 'flex';
    toast('😈 Cheat activated!', 'warning');
  }

  _triggerHintCheat() {
    if (!State.currentWord) { toast('No active word!', 'warning'); return; }
    // Reveal one extra letter locally
    const word = State.currentWord;
    const hint = State.wordHint || word.split('').map(() => '_').join(' ');
    const hintChars = hint.split(' ');
    // Find unrevealed positions
    const unrevealed = [];
    word.split('').forEach((c, i) => {
      if (c !== ' ' && (hintChars[i] === '_' || hintChars[i] === undefined)) unrevealed.push(i);
    });
    if (unrevealed.length === 0) { toast('Word fully revealed!', 'info'); return; }
    const idx = unrevealed[Math.floor(Math.random() * unrevealed.length)];
    hintChars[idx] = word[idx];
    const newHint = hintChars.join(' ');
    State.wordHint = newHint;
    this._updateWordDisplay(newHint);
    toast(`💡 Hint: letter revealed!`, 'info');
  }

  _triggerScoreCheat() {
    const lines = State.players
      .sort((a, b) => b.score - a.score)
      .map(p => `${p.nickname}: ${p.score} pts`);
    lines.forEach(l => this._addChatMsg({ sender: '📊 Scores', text: l, type: 'system' }));
  }

  /* ─── TIMER ──────────────────────────────────────────── */
  _startLocalTimer(max) {
    this._stopLocalTimer();
    let t = max;
    State.timerMax  = max;
    State.timerLeft = t;
    this._updateTimerUI(t, max);

    this._localTimerInterval = setInterval(() => {
      t--;
      if (t < 0) t = 0;
      State.timerLeft = t;
      this._updateTimerUI(t, max);
      if (t <= 10) sfx.timerTick();
      if (t <= 0) this._stopLocalTimer();
    }, 1000);
  }

  _stopLocalTimer() {
    clearInterval(this._localTimerInterval);
  }

  _stopTimers() {
    clearInterval(State.timerInterval);
    clearInterval(State.hintInterval);
    this._stopLocalTimer();
  }

  _updateTimerUI(t, max) {
    document.getElementById('timer-text').textContent = t;
    const arc  = document.getElementById('timer-arc');
    const pct  = max > 0 ? (t / max) * 100 : 0;
    arc.style.strokeDasharray = `${pct}, 100`;
    arc.className = 'timer-arc' + (t <= 10 ? ' danger' : t <= 20 ? ' warning' : '');
  }

  /* ─── WORD DISPLAY ───────────────────────────────────── */
  _updateWordDisplay(hint) {
    document.getElementById('current-word-display').innerHTML = hint
      .split(' ').map(ch => {
        if (ch === '') return '<span class="hint-letter">&nbsp;&nbsp;</span>';
        if (ch === '_') return '<span class="hint-letter">_</span>';
        return `<span class="hint-letter">${ch}</span>`;
      }).join(' ');
  }

  /* ─── CANVAS ─────────────────────────────────────────── */
  _clearCanvas() {
    this.engine?.clear(false);
  }

  _hideCanvasOverlay() {
    document.getElementById('canvas-overlay').style.display = 'none';
  }

  _showCanvasOverlay(html) {
    document.getElementById('canvas-overlay').style.display = 'flex';
    document.getElementById('overlay-content').innerHTML = html;
  }

  /* ─── PLAYER LIST ────────────────────────────────────── */
  _refreshLobbyUI() {
    const list  = document.getElementById('lobby-player-list');
    const count = document.getElementById('lobby-player-count');
    list.innerHTML  = '';
    count.textContent = State.players.length;

    State.players.forEach(p => {
      const li = document.createElement('li');
      const letter = (p.nickname || '?')[0].toUpperCase();
      li.innerHTML = `
        <div class="player-avatar" style="${avatarStyle(p.nickname)}">${letter}</div>
        <span>${this._escHtml(p.nickname)}</span>
        ${p.isHost ? '<span class="host-badge">HOST</span>' : ''}
        ${State.isHost && !p.isHost ? `<button class="kick-btn" data-id="${p.peerId}">Kick</button>` : ''}
      `;
      list.appendChild(li);
    });

    // Kick buttons
    list.querySelectorAll('.kick-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const pid = btn.dataset.id;
        this.net.broadcast({ type: MSG.KICK, peerId: pid });
        this._removePlayer(pid);
        this.net.broadcast({ type: MSG.PLAYER_LIST, players: State.players, settings: State.settings });
        this._refreshLobbyUI();
      });
    });

    // Start button state
    const startBtn = document.getElementById('btn-start-game');
    if (startBtn) {
      startBtn.disabled = State.players.length < 2;
      startBtn.textContent = State.players.length < 2
        ? 'Start Game (need 2+ players)'
        : `Start Game (${State.players.length} players)`;
    }

    // Update settings UI from state
    if (State.settings) {
      const r = document.getElementById('setting-rounds');
      const t = document.getElementById('setting-time');
      const w = document.getElementById('setting-wordpack');
      if (r) r.value = State.settings.rounds;
      if (t) t.value = State.settings.time;
      if (w) w.value = State.settings.wordpack;
    }

    // Disable settings for guests
    if (!State.isHost) {
      ['setting-rounds','setting-time','setting-wordpack'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.disabled = true;
      });
    }
  }

  _refreshGamePlayerList() {
    const list = document.getElementById('game-player-list');
    if (!list) return;
    list.innerHTML = '';

    const sorted = [...State.players].sort((a, b) => b.score - a.score);
    sorted.forEach(p => {
      const li = document.createElement('li');
      const isDrawing = p.peerId === State.drawerPeerId;
      const hasGuessed = State.guessedPlayers.has(p.peerId);
      if (isDrawing)  li.classList.add('is-drawing');
      if (hasGuessed) li.classList.add('guessed-correct');

      const letter = (p.nickname || '?')[0].toUpperCase();
      li.innerHTML = `
        <div class="player-avatar" style="${avatarStyle(p.nickname)};width:24px;height:24px;font-size:0.75rem;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;margin-right:4px;">${letter}</div>
        <span class="player-name-short" title="${this._escHtml(p.nickname)}">${this._escHtml(p.nickname)}</span>
        ${isDrawing ? '<span class="drawing-indicator">✏️</span>' : ''}
        ${hasGuessed ? '<span style="color:#4caf50;font-size:0.7rem">✅</span>' : ''}
        <span class="player-score-badge">⭐ ${p.score}</span>
      `;
      list.appendChild(li);
    });
  }

  /* ─── ROUND END SCREEN ───────────────────────────────── */
  _showRoundEnd(word, roundScores, nextIn) {
    showScreen('screen-round-end');
    document.getElementById('reveal-word').textContent = word || '—';
    document.getElementById('round-end-title').textContent = `Round ${State.currentRound} Complete!`;

    this._renderLeaderboard('leaderboard', roundScores);

    let c = nextIn || 8;
    document.getElementById('next-round-countdown').textContent = `Next round in ${c}s…`;
    const cd = setInterval(() => {
      c--;
      document.getElementById('next-round-countdown').textContent =
        c > 0 ? `Next round in ${c}s…` : 'Starting…';
      if (c <= 0) clearInterval(cd);
    }, 1000);
  }

  /* ─── GAME OVER SCREEN ───────────────────────────────── */
  _showGameOver() {
    State.phase = 'game-over';
    showScreen('screen-gameover');
    this._renderLeaderboard('final-leaderboard', null);

    const winner = [...State.players].sort((a, b) => b.score - a.score)[0];
    if (winner) toast(`🏆 ${winner.nickname} wins with ${winner.score} points!`, 'success', 5000);
  }

  /* ─── LEADERBOARD RENDER ─────────────────────────────── */
  _renderLeaderboard(containerId, roundScores) {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = '';

    const sorted = [...State.players].sort((a, b) => b.score - a.score);
    const medals = ['🥇','🥈','🥉'];

    sorted.forEach((p, idx) => {
      const row = document.createElement('div');
      row.className = `leaderboard-row rank-${idx+1}`;

      const gained = roundScores ? (roundScores[p.peerId] || 0) : 0;
      const letter = (p.nickname || '?')[0].toUpperCase();
      row.innerHTML = `
        <div class="lb-rank">${medals[idx] || (idx + 1)}</div>
        <div class="lb-avatar" style="${avatarStyle(p.nickname)}">${letter}</div>
        <div class="lb-name">${this._escHtml(p.nickname)}${p.isHost ? ' 👑' : ''}</div>
        ${gained > 0 ? `<div class="lb-score-change">+${gained}</div>` : ''}
        <div class="lb-score">${p.score} pts</div>
      `;
      container.appendChild(row);
    });
  }

  /* ─── HOST UTILITIES ─────────────────────────────────── */
  _send(msg) {
    if (State.isHost) {
      this.net.broadcast(msg);
      this._handleMessage(State.myPeerId, msg);
    } else {
      this.net.sendToHost(msg);
    }
  }
}

/* ════════════════════════════════════════════════════════════
   BOOT
════════════════════════════════════════════════════════════ */
const game = new Game();
showScreen('screen-home');

/* ════════════════════════════════════════════════════════════
   README / INSTRUCTIONS (shown in console)
════════════════════════════════════════════════════════════

  ██████╗ ██████╗  █████╗ ██╗    ██╗    ██████╗
  ██╔══██╗██╔══██╗██╔══██╗██║    ██║   ██╔════╝
  ██║  ██║██████╔╝███████║██║ █╗ ██║   ██║  ███╗
  ██║  ██║██╔══██╗██╔══██║██║███╗██║   ██║   ██║
  ██████╔╝██║  ██║██║  ██║╚███╔███╔╝██╗╚██████╔╝
  ╚═════╝ ╚═╝  ╚═╝╚═╝  ╚═╝ ╚══╝╚══╝ ╚═╝ ╚═════╝

  HOW TO RUN:
  ───────────
  Simply open index.html in a modern browser (Chrome/Firefox/Edge recommended).
  No server, no install, no build step needed.

  HOW MULTIPLAYER WORKS (No Backend):
  ────────────────────────────────────
  1. PeerJS (loaded from CDN) provides a FREE public signaling server.
     Its sole job is to exchange the ~1KB WebRTC handshake between peers.
  2. After the handshake, ALL data flows directly P2P via WebRTC DataChannels.
     No game data ever touches any server.
  3. Google STUN servers help peers behind NAT/firewalls discover each other.
  4. The HOST's browser IS the game server – it runs all game logic.

  PLAYING WITH A FRIEND:
  ──────────────────────
  1. Player 1 clicks "Create Room" → shares the 6-char code
  2. Player 2 enters nickname + code → clicks "Join"
  3. Host clicks "Start Game" when everyone is ready

  CHEAT CODES (type in chat during game):
  ─────────────────────────────────────────
  !showword  → Shows current word in a popup
  !cheat     → Same as !showword
  !hint      → Reveals one extra letter of the word
  !score     → Lists all current player scores in chat

════════════════════════════════════════════════════════════ */

console.log(`
%c Draw & Guess – Skribbl.io Clone %c
%c Open index.html to play! No server needed. %c

HOW MULTIPLAYER WORKS:
• PeerJS (free CDN) handles the tiny WebRTC handshake
• All game data flows peer-to-peer via WebRTC DataChannels
• Google STUN servers help with NAT traversal
• Host browser = game server

CHEAT CODES (type in chat):
• !showword / !cheat → reveals current word
• !hint → reveals one extra letter
• !score → shows all scores
`,
'background:#6c63ff;color:white;font-size:14px;font-weight:bold;padding:4px 8px;border-radius:4px 0 0 4px',
'background:#ff6584;color:white;font-size:14px;font-weight:bold;padding:4px 8px;border-radius:0 4px 4px 0',
'background:#1e2a4a;color:#8892b0;padding:2px 8px',
''
);
