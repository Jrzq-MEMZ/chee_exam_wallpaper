// ===== Font Map =====
const FONT_MAP = {
  'DSEG7 Modern': "'DSEG7 Modern', monospace",
  'DSEG7 Classic': "'DSEG7 Classic', monospace",
  'LXGW WenKai': "'LXGW WenKai', serif",
  'LXGW WenKai Mono': "'LXGW WenKai Mono', monospace",
  'Noto Sans SC': "'Noto Sans SC', sans-serif",
  'Microsoft YaHei': "'Microsoft YaHei', sans-serif",
  'SimHei': "'SimHei', sans-serif",
  'KaiTi': "'KaiTi', serif",
  'FangSong': "'FangSong', serif",
  'sans-serif': "sans-serif",
};

// ===== Config =====
let cfg = null;

// Default config (fallback)
const DEFAULT_CFG = {
  '时钟': { '字体': 'DSEG7 Modern', '字号': 120, '颜色': '#E0E0E0', '发光强度': 0 },
  '大倒计时': { '显示': true, '字体': 'LXGW WenKai', '字号': 36, '颜色': '#FFD580', '目标名称': '高考', '目标日期': '2026-06-07' },
  '小倒计时': { '显示': true, '字体': 'LXGW WenKai', '字号': 22, '颜色': '#A8D8EA', '显示数量': 3, '类型列表': [
    { '全称': '普通高等学校招生全国统一考试', '缩略': '统考', '色标': 't1' },
    { '全称': '浙江省普通高校招生选考科目考试', '缩略': '选考', '色标': 't2' }
  ], '日程': [
    { '日期': '2026-06-07', '科目': '语文', '开始': '09:00', '结束': '11:30', '类型': '普通高等学校招生全国统一考试' },
    { '日期': '2026-06-07', '科目': '数学', '开始': '15:00', '结束': '17:00', '类型': '普通高等学校招生全国统一考试' },
    { '日期': '2026-06-08', '科目': '技术', '开始': '09:00', '结束': '10:30', '类型': '浙江省普通高校招生选考科目考试' },
    { '日期': '2026-06-08', '科目': '外语', '开始': '15:00', '结束': '17:00', '类型': '普通高等学校招生全国统一考试' },
    { '日期': '2026-06-09', '科目': '物理', '开始': '08:00', '结束': '09:30', '类型': '浙江省普通高校招生选考科目考试' },
    { '日期': '2026-06-09', '科目': '思想政治', '开始': '10:30', '结束': '12:00', '类型': '浙江省普通高校招生选考科目考试' },
    { '日期': '2026-06-09', '科目': '化学', '开始': '15:00', '结束': '16:30', '类型': '浙江省普通高校招生选考科目考试' },
    { '日期': '2026-06-10', '科目': '历史', '开始': '08:00', '结束': '09:30', '类型': '浙江省普通高校招生选考科目考试' },
    { '日期': '2026-06-10', '科目': '生物学', '开始': '10:30', '结束': '12:00', '类型': '浙江省普通高校招生选考科目考试' },
    { '日期': '2026-06-10', '科目': '地理', '开始': '15:00', '结束': '16:30', '类型': '浙江省普通高校招生选考科目考试' }
  ]},
  '古诗文': { '显示': true, '颜色': '#FFFFFF', '字体': 'LXGW WenKai', '字号': 16, '切换间隔分钟': 30, '毛玻璃模糊度': 20, '背景透明度': 35 },
  '数学公式': { '显示': true, '每次显示条数': 3, '切换间隔分钟': 30 },
  '背景': { '图片切换间隔秒': 30, '遮罩透明度': 30 }
};

// Parsed schedule (computed from config)
let schedule = [];

function parseSchedule(examList) {
  const types = cfg['小倒计时']['类型列表'] || [];
  const typeMap = {};
  for (const t of types) typeMap[t['全称']] = t['缩略'];
  return examList.map(exam => {
    const [y, m, d] = exam['日期'].split('-').map(Number);
    const [sh, sm] = exam['开始'].split(':').map(Number);
    const [eh, em] = exam['结束'].split(':').map(Number);
    return {
      name: exam['科目'],
      type: exam['类型'],
      typeShort: typeMap[exam['类型']] || exam['类型'],
      start: exam['开始'],
      end: exam['结束'],
      startMs: new Date(y, m - 1, d, sh, sm, 0).getTime(),
      endMs: new Date(y, m - 1, d, eh, em, 0).getTime(),
    };
  });
}

async function loadConfig() {
  try {
    const resp = await fetch('config.json');
    if (resp.ok) {
      cfg = await resp.json();
      // Remove the comment key
      delete cfg['// 说明'];
      delete cfg['可用字体'];
    }
  } catch (e) { /* ignore */ }
  if (!cfg) cfg = DEFAULT_CFG;

  // Merge with defaults for missing keys
  for (const section in DEFAULT_CFG) {
    if (!cfg[section]) cfg[section] = {};
    for (const key in DEFAULT_CFG[section]) {
      if (cfg[section][key] === undefined) {
        cfg[section][key] = DEFAULT_CFG[section][key];
      }
    }
  }

  schedule = parseSchedule(cfg['小倒计时']['日程'] || []);
}

// Component positions (saved in localStorage)
let positions = JSON.parse(localStorage.getItem('wallpaper-positions') || '{}');

// ===== Apply Config =====
function applyConfig() {
  const clockCfg = cfg['时钟'];
  const bigCfg = cfg['大倒计时'];
  const smCfg = cfg['小倒计时'];
  const bgCfg = cfg['背景'];
  const ptCfg = cfg['古诗文'];

  const clockEl = document.getElementById('clock');
  const bigEl = document.getElementById('big-countdown');
  const smallEl = document.getElementById('small-countdowns');
  const poetryEl = document.getElementById('poetry-card');

  // Font
  clockEl.style.fontFamily = FONT_MAP[clockCfg['字体']] || 'sans-serif';
  clockEl.style.fontSize = clockCfg['字号'] + 'px';
  bigEl.style.fontFamily = FONT_MAP[bigCfg['字体']] || 'sans-serif';
  bigEl.style.fontSize = bigCfg['字号'] + 'px';
  smallEl.style.fontFamily = FONT_MAP[smCfg['字体']] || 'sans-serif';
  smallEl.style.fontSize = smCfg['字号'] + 'px';

  // Colors (per-component, no glow)
  const clockGlow = clockCfg['发光强度'] || 0;
  clockEl.style.color = clockCfg['颜色'] || '#E0E0E0';
  if (clockGlow > 0) {
    const glowColor = clockCfg['发光颜色'] || clockCfg['颜色'] || '#00FFFF';
    clockEl.style.textShadow = `0 0 ${clockGlow}px ${glowColor}, 0 0 ${clockGlow * 2}px ${glowColor}66`;
  } else {
    clockEl.style.textShadow = 'none';
  }
  bigEl.style.color = bigCfg['颜色'] || '#FFD580';
  bigEl.style.textShadow = 'none';
  smallEl.style.color = smCfg['颜色'] || '#A8D8EA';
  smallEl.style.textShadow = 'none';

  // Overlay
  document.getElementById('overlay').style.opacity = (bgCfg['遮罩透明度'] || 30) / 100;

  // Visibility
  bigEl.style.display = bigCfg['显示'] ? '' : 'none';
  smallEl.style.display = smCfg['显示'] ? '' : 'none';
  poetryEl.style.display = (ptCfg['显示'] || cfg['数学公式']['显示']) ? '' : 'none';

  // Study card styling (shared glass panel)
  const glassPanel = poetryEl.querySelector('.glass-panel');
  glassPanel.style.fontFamily = FONT_MAP[ptCfg['字体']] || 'sans-serif';
  glassPanel.style.fontSize = (ptCfg['字号'] || 16) + 'px';
  glassPanel.style.color = ptCfg['颜色'] || '#FFFFFF';
  const blur = ptCfg['毛玻璃模糊度'] || 20;
  const bgOpacity = (ptCfg['背景透明度'] || 35) / 100;
  glassPanel.style.background = `rgba(0, 0, 0, ${bgOpacity})`;
  glassPanel.style.backdropFilter = `blur(${blur}px)`;
  glassPanel.style.webkitBackdropFilter = `blur(${blur}px)`;

  // Restart slideshow & study timer
  startSlideshow();
  startStudyTimer();

  // Apply saved positions
  applyPositions();
}

// ===== Component Positions =====
function applyPositions() {
  document.querySelectorAll('.draggable').forEach(el => {
    const id = el.dataset.id;
    if (positions[id]) {
      el.style.top = positions[id].top;
      el.style.left = positions[id].left;
      el.style.right = 'auto';
      el.style.transform = 'none';
    }
  });
}

// ===== Drag System =====
let dragState = null;

function initDrag() {
  document.querySelectorAll('.draggable').forEach(el => {
    el.addEventListener('mousedown', onDragStart);
    el.addEventListener('touchstart', onDragStart, { passive: false });
  });
  document.addEventListener('mousemove', onDragMove);
  document.addEventListener('mouseup', onDragEnd);
  document.addEventListener('touchmove', onDragMove, { passive: false });
  document.addEventListener('touchend', onDragEnd);
}

function onDragStart(e) {
  if (e.button && e.button !== 0) return;
  const el = e.currentTarget;
  const rect = el.getBoundingClientRect();
  const pt = e.touches ? e.touches[0] : e;
  dragState = {
    el,
    offsetX: pt.clientX - rect.left,
    offsetY: pt.clientY - rect.top,
  };
  el.classList.add('dragging');
  e.preventDefault();
}

function onDragMove(e) {
  if (!dragState) return;
  const pt = e.touches ? e.touches[0] : e;
  const el = dragState.el;
  const x = pt.clientX - dragState.offsetX;
  const y = pt.clientY - dragState.offsetY;
  el.style.left = x + 'px';
  el.style.top = y + 'px';
  el.style.right = 'auto';
  el.style.transform = 'none';
  e.preventDefault();
}

function onDragEnd() {
  if (!dragState) return;
  const el = dragState.el;
  el.classList.remove('dragging');
  positions[el.dataset.id] = { top: el.style.top, left: el.style.left };
  localStorage.setItem('wallpaper-positions', JSON.stringify(positions));
  dragState = null;
}

// ===== Clock =====
function updateClock() {
  const now = new Date();
  const weekDays = ['日', '一', '二', '三', '四', '五', '六'];
  const dateStr = `${now.getFullYear()}年${now.getMonth() + 1}月${now.getDate()}日 星期${weekDays[now.getDay()]}`;
  const timeStr = pad(now.getHours()) + ':' + pad(now.getMinutes()) + ':' + pad(now.getSeconds());
  document.getElementById('clock-date').textContent = dateStr;
  document.getElementById('clock-time').textContent = timeStr;
}

function pad(n) { return n < 10 ? '0' + n : '' + n; }

// ===== Countdowns =====
function updateCountdowns() {
  const now = Date.now();
  updateBigCountdown(now);
  const smCfg = cfg['小倒计时'];
  if (smCfg['显示']) {
    updateSmallCountdowns(now);
  }
}

function updateBigCountdown(now) {
  const bigCfg = cfg['大倒计时'];
  const el = document.getElementById('big-countdown');
  if (!bigCfg['显示']) { el.style.display = 'none'; return; }
  el.style.display = '';

  const targetStr = bigCfg['目标日期'];
  const targetName = bigCfg['目标名称'] || '高考';
  const parts = targetStr.split('-').map(Number);
  const targetMs = new Date(parts[0], parts[1] - 1, parts[2], 0, 0, 0).getTime();

  const labelEl = document.getElementById('big-countdown-label');
  const valueEl = document.getElementById('big-countdown-value');

  if (now >= targetMs + 86400000 * 4) {
    labelEl.textContent = `${targetName}已结束`;
    valueEl.textContent = '🎉 加油！';
    return;
  }

  const diff = targetMs - now;
  if (diff <= 0) {
    labelEl.textContent = `🎯 ${targetName}进行中`;
    valueEl.textContent = '全力以赴！';
    return;
  }

  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  const mins = Math.floor((diff % 3600000) / 60000);

  labelEl.textContent = `距离${targetName}`;
  valueEl.textContent = days > 0
    ? `${days} 天 ${hours} 小时 ${mins} 分`
    : `${hours} 小时 ${mins} 分`;
}

function updateSmallCountdowns(now) {
  const smCfg = cfg['小倒计时'];
  const container = document.getElementById('small-countdowns');
  const maxCount = smCfg['显示数量'];

  const upcoming = [];
  const current = [];
  for (const exam of schedule) {
    if (now < exam.startMs) upcoming.push(exam);
    else if (now < exam.endMs) current.push(exam);
  }

  const items = [...current, ...upcoming].slice(0, maxCount);

  if (items.length === 0) {
    container.innerHTML = '<div class="small-countdown-item"><span class="sc-label">全部考试已结束 🎉</span></div>';
    return;
  }

  const smColor = cfg['小倒计时']['颜色'] || '#A8D8EA';

  let html = '';
  for (const exam of items) {
    const isCurrent = now >= exam.startMs && now < exam.endMs;

    if (isCurrent) {
      const remain = exam.endMs - now;
      const h = Math.floor(remain / 3600000);
      const m = Math.floor((remain % 3600000) / 60000);
      const s = Math.floor((remain % 60000) / 1000);
      const timeStr = h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
      html += `<div class="small-countdown-item current" style="border-left-color:${smColor}">
        <span class="sc-label">${exam.name} ${exam.typeShort}</span>
        <span class="sc-status" style="color:${smColor}">考试中</span>
        <span class="sc-time">剩余 ${timeStr}</span>
      </div>`;
    } else {
      const diff = exam.startMs - now;
      const d = Math.floor(diff / 86400000);
      const h = Math.floor((diff % 86400000) / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      let timeStr;
      if (d > 0) timeStr = `${d}天${h}时${m}分`;
      else if (h > 0) timeStr = `${h}时${m}分`;
      else timeStr = `${m}分`;
      html += `<div class="small-countdown-item">
        <span class="sc-label">${exam.name} ${exam.typeShort} ${exam.start}-${exam.end}</span>
        <span class="sc-status">开始</span>
        <span class="sc-time">倒计时 ${timeStr}</span>
      </div>`;
    }
  }
  container.innerHTML = html;
}

// ===== Study Card (Poetry + Math) =====
let poems = [];
let mathFormulas = {};
let currentPoetryGroup = [];
let currentMathGroup = [];
let lastPoetryKey = '';
let lastMathKey = '';
let studySwitchMs = 0;  // timestamp of next switch (shared timer)
let studyIntervalId = null;

async function loadPoems() {
  try {
    const resp = await fetch('poems.json');
    if (resp.ok) poems = await resp.json();
  } catch (e) { /* ignore */ }
}

async function loadMathFormulas() {
  try {
    const resp = await fetch('math-formulas.json');
    if (resp.ok) {
      const raw = await resp.json();
      delete raw['// 说明'];
      mathFormulas = raw;
    }
  } catch (e) { /* ignore */ }
}

// --- Poetry ---

function selectPoetryGroup() {
  if (poems.length === 0) return [];

  const longProse = poems.filter(p => p.category === '文言文' && p.length === 'long');
  const shortProse = poems.filter(p => p.category === '文言文' && p.length === 'short');
  const longPoem = poems.filter(p => p.category === '诗词曲' && p.length === 'long');
  const shortPoem = poems.filter(p => p.category === '诗词曲' && p.length === 'short');

  const rand = Math.random();
  let group = [];
  let key = '';

  if (rand < 0.3 && longProse.length > 0) {
    const pick = longProse[Math.floor(Math.random() * longProse.length)];
    group = [pick];
    key = 'LP:' + pick.id;
  } else if (rand < 0.5 && shortProse.length > 0) {
    const shuffled = [...shortProse].sort(() => Math.random() - 0.5);
    group = shuffled.slice(0, 2);
    key = 'SP:' + group.map(p => p.id).join(',');
  } else if (rand < 0.75 && longPoem.length > 0) {
    const count = Math.random() < 0.4 && longPoem.length >= 2 ? 2 : 1;
    const shuffled = [...longPoem].sort(() => Math.random() - 0.5);
    group = shuffled.slice(0, count);
    key = 'LPoem:' + group.map(p => p.id).join(',');
  } else {
    const count = 3 + Math.floor(Math.random() * 3);
    const shuffled = [...shortPoem].sort(() => Math.random() - 0.5);
    group = shuffled.slice(0, count);
    key = 'SPoem:' + group.map(p => p.id).join(',');
  }

  if (key === lastPoetryKey && poems.length > 3) {
    return selectPoetryGroup();
  }
  lastPoetryKey = key;
  return group;
}

function renderPoetry() {
  const ptCfg = cfg['古诗文'];
  const container = document.getElementById('poetry-content');

  if (!ptCfg['显示'] || poems.length === 0) {
    container.innerHTML = '';
    return;
  }

  currentPoetryGroup = selectPoetryGroup() || [];
  if (currentPoetryGroup.length === 0) { container.innerHTML = ''; return; }

  let html = '';
  for (const poem of currentPoetryGroup) {
    let text = poem.content;
    text = text.replace(/([。！？；】])/g, '$1\n');
    text = text.replace(/\n{2,}/g, '\n');
    text = text.trim();

    html += `<div class="poetry-item">
      <div class="poetry-title">${poem.title}</div>
      <div class="poetry-author">${poem.author}</div>
      <div class="poetry-text">${text}</div>
    </div>`;
  }

  container.innerHTML = html;
}

// --- Math Formulas ---

function selectMathGroup() {
  const categories = Object.keys(mathFormulas).filter(k => k !== '// 说明');
  if (categories.length === 0) return { category: '', items: [] };

  // Pick a random category
  const category = categories[Math.floor(Math.random() * categories.length)];
  const items = mathFormulas[category];
  if (!items || items.length === 0) return { category: '', items: [] };

  const count = cfg['数学公式']['每次显示条数'] || 3;
  const shuffled = [...items].sort(() => Math.random() - 0.5);
  const selected = shuffled.slice(0, Math.min(count, items.length));

  const key = 'M:' + category + ':' + selected.map(i => i['标题']).join(',');
  if (key === lastMathKey && categories.length > 1) {
    return selectMathGroup();
  }
  lastMathKey = key;

  return { category, items: selected };
}

function renderMath() {
  const mathCfg = cfg['数学公式'];
  const container = document.getElementById('math-content');
  const divider = document.getElementById('math-divider');

  if (!mathCfg['显示'] || Object.keys(mathFormulas).length === 0) {
    container.innerHTML = '';
    divider.classList.add('hidden');
    return;
  }

  divider.classList.remove('hidden');
  const group = selectMathGroup();
  if (group.items.length === 0) { container.innerHTML = ''; divider.classList.add('hidden'); return; }

  let html = `<div class="math-section-title">📐 ${group.category}</div>`;
  for (const item of group.items) {
    html += `<div class="math-item">
      <div class="math-item-title">${item['标题']}</div>
      <div class="math-item-content">${item['内容']}</div>
    </div>`;
  }

  container.innerHTML = html;
}

// --- Combined render ---

function renderStudyCard() {
  renderPoetry();
  renderMath();

  // Set shared switch timer (use the shorter interval)
  const ptInterval = cfg['古诗文']['切换间隔分钟'] || 30;
  const mathInterval = cfg['数学公式']['切换间隔分钟'] || 30;
  const intervalMin = Math.min(ptInterval, mathInterval);
  studySwitchMs = Date.now() + intervalMin * 60000;

  // Scroll glass panel to top
  const panel = document.querySelector('#poetry-card .glass-panel');
  if (panel) panel.scrollTop = 0;
}

function updateStudyTimer() {
  const timerEl = document.getElementById('poetry-timer');
  const ptShow = cfg['古诗文']['显示'];
  const mathShow = cfg['数学公式']['显示'];
  if (!studySwitchMs || (!ptShow && !mathShow)) {
    timerEl.textContent = '';
    return;
  }
  const remain = studySwitchMs - Date.now();
  if (remain <= 0) {
    renderStudyCard();
    return;
  }
  const m = Math.floor(remain / 60000);
  const s = Math.floor((remain % 60000) / 1000);
  timerEl.textContent = `⏱ ${pad(m)}:${pad(s)}`;
}

function startStudyTimer() {
  if (studyIntervalId) clearInterval(studyIntervalId);
  studyIntervalId = setInterval(updateStudyTimer, 1000);
}

// ===== Background Slideshow =====
let images = [];
let currentImg = 0;
let bgA = true;
let slideshowTimer = null;

async function loadImages() {
  const exts = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp'];

  // If selected images are configured, use them directly
  const selected = cfg['背景']['选中图片'];
  if (Array.isArray(selected) && selected.length > 0) {
    images = selected.map(f => 'images/' + f);
    if (images.length > 0) showImage(0);
    return;
  }

  const found = [];

  // Method 1: images.txt list
  try {
    const resp = await fetch('images/images.txt');
    if (resp.ok) {
      const text = await resp.text();
      const lines = text.split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('#'));
      for (const line of lines) {
        found.push('images/' + line);
      }
    }
  } catch (e) { /* no list file */ }

  // Method 2: numbered 1..200
  if (found.length === 0) {
    for (let i = 1; i <= 200; i++) {
      for (const ext of exts) {
        const p = `images/${i}.${ext}`;
        try {
          const resp = await fetch(p, { method: 'HEAD' });
          if (resp.ok) {
            found.push(p);
            break;
          }
        } catch (e) { /* skip */ }
      }
    }
  }

  // Method 3: common names
  if (found.length === 0) {
    const names = ['bg', 'background', 'wallpaper', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10'];
    for (const name of names) {
      for (const ext of exts) {
        const p = `images/${name}.${ext}`;
        try {
          const resp = await fetch(p, { method: 'HEAD' });
          if (resp.ok) found.push(p);
        } catch (e) { /* skip */ }
      }
    }
  }

  images = found;
  if (images.length > 0) showImage(0);
}

function showImage(index) {
  if (images.length === 0) return;
  const activeId = bgA ? 'bg-a' : 'bg-b';
  const inactiveId = bgA ? 'bg-b' : 'bg-a';
  document.getElementById(activeId).style.backgroundImage = `url('${images[index]}')`;
  document.getElementById(activeId).classList.add('active');
  document.getElementById(inactiveId).classList.remove('active');
  bgA = !bgA;
}

function nextImage() {
  if (images.length <= 1) return;
  currentImg = (currentImg + 1) % images.length;
  showImage(currentImg);
}

function startSlideshow() {
  if (slideshowTimer) clearInterval(slideshowTimer);
  const interval = cfg['背景']['图片切换间隔秒'] || 30;
  if (images.length > 1) {
    slideshowTimer = setInterval(nextImage, interval * 1000);
  }
}

// ===== Init =====
async function init() {
  await loadConfig();
  await loadPoems();
  await loadMathFormulas();
  applyConfig();
  initDrag();
  await loadImages();

  updateClock();
  updateCountdowns();
  renderStudyCard();
  setInterval(updateClock, 1000);
  setInterval(updateCountdowns, 1000);

  startSlideshow();
  startStudyTimer();

  // Watch config.json for changes (poll every 3s)
  let configCache = '';
  setInterval(async () => {
    try {
      const resp = await fetch('config.json?t=' + Date.now());
      const text = await resp.text();
      if (text.length !== configCache.length || text !== configCache) {
        const oldImages = JSON.stringify(cfg['背景']['选中图片']);
        configCache = text;
        const newCfg = JSON.parse(text);
        delete newCfg['// 说明'];
        delete newCfg['可用字体'];
        cfg = newCfg;
        for (const section in DEFAULT_CFG) {
          if (!cfg[section]) cfg[section] = {};
          for (const key in DEFAULT_CFG[section]) {
            if (cfg[section][key] === undefined) cfg[section][key] = DEFAULT_CFG[section][key];
          }
        }
        schedule = parseSchedule(cfg['小倒计时']['日程'] || []);
        applyConfig();
        updateCountdowns();
        renderStudyCard();
        const newImages = JSON.stringify(cfg['背景']['选中图片']);
        if (oldImages !== newImages) {
          loadImages();
        }
      }
    } catch (e) { /* ignore */ }
  }, 3000);
}

document.addEventListener('DOMContentLoaded', init);
