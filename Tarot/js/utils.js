// Utility functions for the Tarot app

// Fisher-Yates shuffle
function shuffle(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// Random int in range [min, max]
function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Pick n random items from array
function pickRandom(array, n) {
  return shuffle(array).slice(0, n);
}

// Random boolean, 50% chance
function randomBool() {
  return Math.random() < 0.5;
}

// Random chance with given probability
function chance(probability) {
  return Math.random() < probability;
}

// Format date as Chinese date string
function formatDate(date) {
  const d = date || new Date();
  const y = d.getFullYear();
  const m = d.getMonth() + 1;
  const day = d.getDate();
  return `${y}年${m}月${day}日`;
}

// Generate a unique ID
function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

// Save to localStorage
function saveToStorage(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (e) {
    console.warn('Failed to save to localStorage:', e);
  }
}

// Load from localStorage
function loadFromStorage(key, defaultValue = null) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : defaultValue;
  } catch (e) {
    console.warn('Failed to load from localStorage:', e);
    return defaultValue;
  }
}

// Get element by ID shorthand
function $(id) {
  return document.getElementById(id);
}

// Create HTML element from string
function createElement(html) {
  const template = document.createElement('template');
  template.innerHTML = html.trim();
  return template.content.firstChild;
}

// Debounce function
function debounce(fn, delay) {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
}

// Show toast message
function showToast(message, duration = 2000) {
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  toast.style.cssText = `
    position: fixed; top: 20px; left: 50%; transform: translateX(-50%);
    background: var(--herbal-card); color: var(--herbal-accent-gold);
    padding: 0.75rem 1.5rem; border-radius: 9999px; z-index: 200;
    border: 1px solid var(--herbal-border);
    box-shadow: var(--herbal-shadow-elevated);
    font-family: var(--herbal-font-serif);
    animation: fadeIn 0.3s ease;
  `;
  document.body.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transition = 'opacity 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, duration);
}

// Calculate astrological compatibility score (0-100)
function calcCompatibility(personA, personB) {
  if (!personA || !personB) return 0;

  const signs = ['白羊座', '金牛座', '双子座', '巨蟹座', '狮子座', '处女座',
                 '天秤座', '天蝎座', '射手座', '摩羯座', '水瓶座', '双鱼座'];

  // Simplified compatibility matrix (same element = high, complementary elements = medium)
  const elements = {
    '白羊座': '火', '狮子座': '火', '射手座': '火',
    '金牛座': '土', '处女座': '土', '摩羯座': '土',
    '双子座': '风', '天秤座': '风', '水瓶座': '风',
    '巨蟹座': '水', '天蝎座': '水', '双鱼座': '水',
  };

  const elemA = elements[personA.sunSign] || '火';
  const elemB = elements[personB.sunSign] || '水';

  let baseScore = 50;

  // Same element: very compatible
  if (elemA === elemB) baseScore = 80;
  // Compatible elements: fire-air, earth-water
  else if ((elemA === '火' && elemB === '风') || (elemA === '风' && elemB === '火')) baseScore = 70;
  else if ((elemA === '土' && elemB === '水') || (elemA === '水' && elemB === '土')) baseScore = 70;
  // Challenging: fire-water, earth-air
  else if ((elemA === '火' && elemB === '水') || (elemA === '水' && elemB === '火')) baseScore = 45;
  else if ((elemA === '土' && elemB === '风') || (elemA === '风' && elemB === '土')) baseScore = 45;
  // Other combinations
  else baseScore = 60;

  // Add some randomness (±10)
  baseScore += randomInt(-10, 10);
  return Math.max(5, Math.min(98, baseScore));
}

// Determine relationship star type (星宿关系)
function calcStarRelation(personA, personB) {
  const types = [
    { name: '安坏', desc: '宿命的纠缠，彼此是对方最重要的课题。相爱相杀，情深缘重。' },
    { name: '荣亲', desc: '天然的亲近感，如亲人般的温暖与信赖。前世有深厚的缘分。' },
    { name: '友衰', desc: '轻松愉快的伙伴，在一起总是充满欢笑和正能量。' },
    { name: '危成', desc: '互相成就的关系，彼此是对方事业和成长的贵人。' },
    { name: '业障', desc: '前世业力的牵绊，需要在这一世共同化解和成长。' },
  ];
  return types[randomInt(0, types.length - 1)];
}

// Get daily herb/plant fortune
const DAILY_HERBS = [
  { name: '迷迭香', name_en: 'Rosemary', desc: '记忆的守护者。今日适合回顾旧事，在遗忘中寻回被藏匿的线索。让迷迭香的清冽为你照亮过往的岔路。' },
  { name: '薰衣草', name_en: 'Lavender', desc: '宁静的使者。今日适合放松身心，让薰衣草的芬芳驱散焦虑与不安。在平静中找到内心的答案。' },
  { name: '鼠尾草', name_en: 'Sage', desc: '智慧的净化者。今日适合清理负能量，以清晰的头脑面对选择。燃烧鼠尾草，净化你的空间与心灵。' },
  { name: '洋甘菊', name_en: 'Chamomile', desc: '温柔的治愈者。今日适合善待自己，耐心等待花开。洋甘菊的温柔能量能抚平一切焦躁。' },
  { name: '罗勒', name_en: 'Basil', desc: '保护与勇气的赋予者。今日需要坚定内心，面对挑战不退缩。罗勒的能量将助你披荆斩棘。' },
  { name: '薄荷', name_en: 'Mint', desc: '清醒与活力的源泉。今日适合做出重要决定，薄荷的清凉能拂去迷雾，带来清晰的视野。' },
  { name: '金盏花', name_en: 'Calendula', desc: '阳光的化身。今日好运与温暖相伴，金盏花的金色光芒将照亮你的道路。' },
  { name: '玫瑰', name_en: 'Rose', desc: '爱的使者。今日与爱相关的能量特别活跃。打开心扉，让玫瑰的芬芳引导你感受爱的无处不在。' },
  { name: '艾草', name_en: 'Mugwort', desc: '梦境与直觉的守护者。今日适合关注梦境和直觉信号。艾草将打开你与潜意识沟通的通道。' },
  { name: '月桂', name_en: 'Bay Laurel', desc: '胜利与荣誉的象征。今日你的努力将获得认可。月桂的荣耀光环正在为你加冕。' },
];

function getDailyHerb() {
  const today = new Date();
  const dayOfYear = Math.floor((today - new Date(today.getFullYear(), 0, 0)) / (1000 * 60 * 60 * 24));
  return DAILY_HERBS[dayOfYear % DAILY_HERBS.length];
}
