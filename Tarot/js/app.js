// ===== Main Application Controller =====
const App = {
  // State
  currentPage: 'home',
  theme: 'dark',
  history: [],
  userProfile: null,
  currentReading: null,  // { type, spread, cards, question, timestamp }
  currentCPReading: null,

  // Initialize the app
  init() {
    try {
      console.log('[Tarot] App initializing...');
      this.loadState();
      console.log('[Tarot] Theme:', this.theme, '| History:', this.history.length, 'records');
      this.bindNavigation();
      console.log('[Tarot] Navigation bound');
      this.bindThemeToggle();
      this.navigate(this.currentPage || 'home');
      console.log('[Tarot] App initialized successfully');
    } catch (e) {
      console.error('[Tarot] Init failed:', e.message, e.stack);
    }
  },

  // Load persisted state
  loadState() {
    this.theme = loadFromStorage('tarot_theme', 'dark');
    this.history = loadFromStorage('tarot_history', []);
    this.userProfile = loadFromStorage('tarot_user_profile', {
      name: '小草巫师',
      birthday: '1995-03-15',
      sunSign: '双鱼座',
    });
    this.applyTheme();
  },

  // Save state
  saveState() {
    saveToStorage('tarot_theme', this.theme);
    saveToStorage('tarot_history', this.history);
    saveToStorage('tarot_user_profile', this.userProfile);
  },

  // Apply theme to document
  applyTheme() {
    document.documentElement.className = this.theme;
    // Update theme-color meta for mobile browser chrome
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.content = this.theme === 'dark' ? '#1a1f16' : '#f5f0e8';
    }
  },

  // Page navigation
  navigate(page, data = null) {
    try {
      console.log('[Tarot] Navigating to:', page);
      // Hide all pages
      document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));

      // Show target page
      const target = document.getElementById(`page-${page}`);
      if (target) {
        target.classList.add('active');
        this.currentPage = page;
      } else {
        console.warn('[Tarot] Page target not found: page-' + page);
      }

      // Update tab bar
      document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.page === page);
      });

      // Page-specific init
      this.initPage(page, data);

      // Scroll to top
      window.scrollTo(0, 0);

      saveToStorage('tarot_current_page', page);
    } catch (e) {
      console.error('[Tarot] Navigation error:', e.message, e.stack);
    }
  },

  // Initialize page-specific logic
  initPage(page, data) {
    switch (page) {
      case 'home': this.initHome(); break;
      case 'divination': this.initDivination(); break;
      case 'tarot': this.initTarot(data); break;
      case 'lenormand': this.initLenormand(data); break;
      case 'astrodice': this.initAstroDice(data); break;
      case 'cp': this.initCP(data); break;
      case 'result': this.initResult(data); break;
      case 'archive': this.initArchive(); break;
    }
  },

  // Navigation bindings
  bindNavigation() {
    // Tab bar buttons
    const tabBtns = document.querySelectorAll('.tab-btn');
    console.log('[Tarot] Found', tabBtns.length, 'tab buttons');
    tabBtns.forEach(btn => {
      console.log('[Tarot] Binding tab:', btn.dataset.page);
      btn.addEventListener('click', (e) => {
        console.log('[Tarot] Tab clicked:', btn.dataset.page);
        this.navigate(btn.dataset.page);
      });
    });

    // Portal cards on home page
    document.addEventListener('click', (e) => {
      const portal = e.target.closest('[data-portal]');
      if (portal) {
        this.navigate(portal.dataset.portal);
      }
    });

    // Result page CTA
    document.addEventListener('click', (e) => {
      const cta = e.target.closest('[data-cta]');
      if (cta) {
        const page = cta.dataset.cta;
        if (page === 'result' && this.currentReading) {
          this.navigate('result', this.currentReading);
        } else if (page) {
          this.navigate(page);
        }
      }
    });

    // Back button
    document.addEventListener('click', (e) => {
      const backBtn = e.target.closest('[data-back]');
      if (backBtn) {
        const target = backBtn.dataset.back || 'home';
        this.navigate(target);
      }
    });

    // Divination type selection
    document.addEventListener('click', (e) => {
      const divType = e.target.closest('[data-div-type]');
      if (divType) {
        this.navigate(divType.dataset.divType);
      }
    });
  },

  // Theme toggle
  bindThemeToggle() {
    const themeBtn = document.getElementById('theme-toggle');
    if (themeBtn) {
      themeBtn.addEventListener('click', () => {
        this.theme = this.theme === 'dark' ? 'light' : 'dark';
        this.applyTheme();
        this.saveState();
        this.updateThemeDisplay();
      });
    }
  },

  updateThemeDisplay() {
    const label = document.getElementById('theme-label');
    if (label) {
      label.textContent = this.theme === 'dark' ? '深色模式' : '浅色模式';
    }
  },

  // ===== HOME PAGE =====
  initHome() {
    // Daily Herbal Fortune Card
    const herb = getDailyHerb();
    const herbNameEl = document.getElementById('daily-herb-name');
    const herbDescEl = document.getElementById('daily-herb-desc');
    if (herbNameEl) herbNameEl.textContent = `${herb.name} · ${herb.name_en}`;
    if (herbDescEl) herbDescEl.textContent = herb.desc;

    // Daily Fortune Scroll (今日星运)
    const dailyFortune = this.generateDailyFortune();
    const fortuneTextEl = document.getElementById('home-fortune-text');
    const fortuneQuoteEl = document.getElementById('home-fortune-quote');
    const fortuneHerbNameEl = document.getElementById('home-fortune-herb-name');
    const fortuneHerbDescEl = document.getElementById('home-fortune-herb-desc');

    if (fortuneTextEl) fortuneTextEl.textContent = dailyFortune.text;
    if (fortuneQuoteEl) fortuneQuoteEl.textContent = `「${dailyFortune.quote}」`;
    if (fortuneHerbNameEl) fortuneHerbNameEl.textContent = herb.name;
    if (fortuneHerbDescEl) fortuneHerbDescEl.textContent = `${herb.name_en} · ${herb.desc}`;
  },

  // ===== DIVINATION HUB =====
  initDivination() {
    const pageEl = document.getElementById('page-divination');
    if (!pageEl) return;

    pageEl.innerHTML = `
      <main class="min-h-screen pb-24 px-4 pt-6 max-w-md mx-auto">

        <!-- Header -->
        <section class="text-center mb-5">
          <h1 class="herbal-display text-2xl mb-1" style="color: var(--herbal-foreground);">✨ 自测占卜</h1>
          <p class="herbal-body text-sm" style="color: var(--herbal-muted-foreground);">选择一种方式，探索命运的指引</p>
        </section>

        <!-- Green Banner -->
        <section class="mb-5">
          <div class="herbal-green-banner">
            <div class="flex items-center justify-center gap-2 mb-1">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--herbal-sage)" stroke-width="1.5">
                <circle cx="12" cy="12" r="10"/><path d="M12 2a10 10 0 0 1 0 20"/><path d="M2 12h20"/>
              </svg>
              <span class="herbal-heading text-sm" style="color: var(--herbal-sage);">占卜方式</span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--herbal-sage)" stroke-width="1.5">
                <circle cx="12" cy="12" r="10"/><path d="M12 2a10 10 0 0 1 0 20"/><path d="M2 12h20"/>
              </svg>
            </div>
          </div>
        </section>

        <!-- Three Divination Cards -->
        <section class="mb-5">
          <div class="flex flex-col gap-3">
            <!-- Tarot -->
            <div class="herbal-specimen-card p-5 flex items-center gap-4 cursor-pointer transition-all duration-300 hover:scale-[1.01]"
                 data-div-type="tarot"
                 style="border-color: rgba(201,168,76,0.25);">
              <div class="w-14 h-14 rounded-full flex-shrink-0 flex items-center justify-center"
                   style="background: linear-gradient(135deg, rgba(201,168,76,0.15), rgba(201,168,76,0.05)); border: 1.5px solid rgba(201,168,76,0.3);">
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="var(--herbal-accent-gold)" stroke-width="1.5">
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
                </svg>
              </div>
              <div class="flex-1 min-w-0">
                <h3 class="herbal-heading text-lg" style="color: var(--herbal-foreground);">塔罗牌</h3>
                <p class="herbal-body text-sm mt-0.5" style="color: var(--herbal-muted-foreground);">78张经典韦特塔罗 · 多种牌阵选择</p>
                <div class="flex gap-1.5 mt-2">
                  <span class="div-tag" style="background-color: rgba(201,168,76,0.1); color: var(--herbal-accent-gold); border: 1px solid rgba(201,168,76,0.15);">单张指引</span>
                  <span class="div-tag" style="background-color: rgba(201,168,76,0.1); color: var(--herbal-accent-gold); border: 1px solid rgba(201,168,76,0.15);">三张牌阵</span>
                  <span class="div-tag" style="background-color: rgba(201,168,76,0.1); color: var(--herbal-accent-gold); border: 1px solid rgba(201,168,76,0.15);">十字展开</span>
                </div>
              </div>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--herbal-muted-foreground)" stroke-width="1.5" opacity="0.4">
                <polyline points="9 18 15 12 9 6"/>
              </svg>
            </div>

            <!-- Lenormand -->
            <div class="herbal-specimen-card p-5 flex items-center gap-4 cursor-pointer transition-all duration-300 hover:scale-[1.01]"
                 data-div-type="lenormand"
                 style="border-color: rgba(135,160,135,0.25);">
              <div class="w-14 h-14 rounded-full flex-shrink-0 flex items-center justify-center"
                   style="background: linear-gradient(135deg, rgba(135,160,135,0.15), rgba(135,160,135,0.05)); border: 1.5px solid rgba(135,160,135,0.3);">
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="var(--herbal-sage)" stroke-width="1.5">
                  <circle cx="12" cy="10" r="4"/><path d="M12 14v8"/>
                </svg>
              </div>
              <div class="flex-1 min-w-0">
                <h3 class="herbal-heading text-lg" style="color: var(--herbal-foreground);">雷诺曼</h3>
                <p class="herbal-body text-sm mt-0.5" style="color: var(--herbal-muted-foreground);">36张日常预言 · 简洁精准的指引</p>
                <div class="flex gap-1.5 mt-2">
                  <span class="div-tag" style="background-color: rgba(135,160,135,0.1); color: var(--herbal-sage); border: 1px solid rgba(135,160,135,0.15);">三张线型</span>
                  <span class="div-tag" style="background-color: rgba(135,160,135,0.1); color: var(--herbal-sage); border: 1px solid rgba(135,160,135,0.15);">五张线型</span>
                  <span class="div-tag" style="background-color: rgba(135,160,135,0.1); color: var(--herbal-sage); border: 1px solid rgba(135,160,135,0.15);">九宫格</span>
                </div>
              </div>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--herbal-muted-foreground)" stroke-width="1.5" opacity="0.4">
                <polyline points="9 18 15 12 9 6"/>
              </svg>
            </div>

            <!-- Astro Dice -->
            <div class="herbal-specimen-card p-5 flex items-center gap-4 cursor-pointer transition-all duration-300 hover:scale-[1.01]"
                 data-div-type="astrodice"
                 style="border-color: rgba(196,139,122,0.25);">
              <div class="w-14 h-14 rounded-full flex-shrink-0 flex items-center justify-center"
                   style="background: linear-gradient(135deg, rgba(196,139,122,0.15), rgba(196,139,122,0.05)); border: 1.5px solid rgba(196,139,122,0.3);">
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="var(--herbal-accent-rose)" stroke-width="1.5">
                  <path d="M12 2l3 6.5L22 9l-5 4.5 1.5 6.5L12 16.5 5.5 20 7 13.5 2 9l7-.5z"/>
                </svg>
              </div>
              <div class="flex-1 min-w-0">
                <h3 class="herbal-heading text-lg" style="color: var(--herbal-foreground);">星骰</h3>
                <p class="herbal-body text-sm mt-0.5" style="color: var(--herbal-muted-foreground);">行星·星座·宫位 · 占星骰子快速指引</p>
                <div class="flex gap-1.5 mt-2">
                  <span class="div-tag" style="background-color: rgba(196,139,122,0.1); color: var(--herbal-accent-rose); border: 1px solid rgba(196,139,122,0.15);">快速投掷</span>
                  <span class="div-tag" style="background-color: rgba(196,139,122,0.1); color: var(--herbal-accent-rose); border: 1px solid rgba(196,139,122,0.15);">即时解读</span>
                </div>
              </div>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--herbal-muted-foreground)" stroke-width="1.5" opacity="0.4">
                <polyline points="9 18 15 12 9 6"/>
              </svg>
            </div>
          </div>
        </section>

        <!-- CP Portal Card -->
        <section class="mb-6">
          <div class="herbal-specimen-card-rose p-4 flex items-center gap-4 cursor-pointer transition-all duration-300 hover:scale-[1.01]"
               data-div-type="cp"
               style="background: linear-gradient(135deg, rgba(196,139,122,0.06) 0%, rgba(201,168,76,0.03) 100%);">
            <div class="w-12 h-12 rounded-full flex-shrink-0 flex items-center justify-center"
                 style="background: linear-gradient(135deg, rgba(196,139,122,0.18), rgba(196,139,122,0.08)); border: 1.5px solid rgba(196,139,122,0.3);">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="var(--herbal-accent-rose)" opacity="0.8">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
              </svg>
            </div>
            <div class="flex-1 min-w-0">
              <h3 class="herbal-heading text-base" style="color: var(--herbal-foreground);">糖分工厂 · CP测算</h3>
              <p class="herbal-body text-sm mt-0.5" style="color: var(--herbal-muted-foreground);">星盘合盘 · 星宿关系 · 嗑糖报告</p>
            </div>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--herbal-muted-foreground)" stroke-width="1.5" opacity="0.5">
              <polyline points="9 18 15 12 9 6"/>
            </svg>
          </div>
        </section>

      </main>
    `;
  },

  generateDailyFortune() {
    const fortunes = [
      { text: '今天的星辰排列显示出一种微妙的平衡。你可能会在午后遇到一个意想不到的转折，它将以温柔的方式改变你对某件事的看法。保持心灵的开放，让直觉引导你的选择。水星与月亮的相位暗示着沟通上的好运——这是表达心意的好时机。', quote: '宇宙从不着急，但一切都在正确的时间发生。' },
      { text: '今日的能量集中在内在成长上。你可能会发现自己在独处时获得最深刻的洞察。金星的相位提醒你关注身边的美好——一缕阳光、一杯热茶、或是一句温暖的问候。这些微小的幸福汇聚起来，就是今天最大的财富。', quote: '安静的心灵能听见命运最细微的耳语。' },
      { text: '火星的力量在今天格外活跃，带来行动的勇气与决断力。如果你一直在犹豫某件事，今天就是行动的最佳时机。不过请记住，勇猛与鲁莽之间只有一线之隔。让热情成为你的燃料，但让智慧掌舵你的方向。', quote: '真正的勇气不是不害怕，而是带着恐惧继续前行。' },
      { text: '月亮今天与海王星形成和谐的相位，激发了你内在的直觉力与共情能力。你可能会比平时更容易感知到他人的情绪和需求。这是一个适合创造性工作的日子——无论是画画、写作还是音乐，让灵感自由流淌吧。', quote: '灵感是灵魂在说话，安静下来才能听见。' },
      { text: '今天的土星能量带来稳定与秩序感。适合整理思绪、规划未来、完成那些被你搁置已久的事情。虽然可能会感到有些压力，但正是这些压力在帮助你成长为一棵更坚实的大树。记住，根基越深，枝叶越茂盛。', quote: '每一次坚持，都是未来自己的荣耀。' },
      { text: '木星的幸运能量在今天温柔地笼罩着你。这是一个适合社交与分享的日子——你的一句无心之言可能会成为别人心中的一盏明灯。同时也要留意身边出现的新机会，它们可能以不起眼的方式出现。保持感恩之心，好运自会降临。', quote: '幸运不是偶然，而是准备遇见了机会。' },
    ];
    return fortunes[Math.floor(Math.random() * fortunes.length)];
  },

  // ===== TAROT PAGE =====
  initTarot(data) {
    const state = {
      spread: 'three',
      question: '',
      cards: [],
      flipped: [],
      phase: 'input', // input | shuffle | draw | reveal | interpret
      perspective: 'mystic', // mystic | cp
    };

    // Store state on the page element
    const pageEl = document.getElementById('page-tarot');
    if (!pageEl) return;
    pageEl._state = state;

    this.renderTarot(pageEl, state);
  },

  renderTarot(pageEl, state) {
    pageEl.innerHTML = this.buildTarotHTML(state);
    this.bindTarotEvents(pageEl, state);
  },

  buildTarotHTML(state) {
    const perspectiveLabels = state.perspective === 'mystic'
      ? ['神秘学视角', 'CP磕糖视角']
      : ['CP磕糖视角', '神秘学视角'];
    const spreadOptions = [
      { key: 'single', name: '单张指引', desc: '每日运势', icon: 'single' },
      { key: 'three', name: '三张牌阵', desc: '过去 · 现在 · 未来', icon: 'three', selected: true },
      { key: 'five', name: '五张牌阵', desc: '十字展开', icon: 'five' },
      { key: 'cp', name: 'CP双人牌阵', desc: '关系解读', icon: 'cp' },
    ];

    const spreadBtns = spreadOptions.map(s => `
      <div class="flex-shrink-0 w-28 p-3 flex flex-col items-center cursor-pointer spread-option ${s.selected ? 'selected' : 'herbal-specimen-card'}"
           data-spread="${s.key}" style="transition: all 0.3s ease;">
        <div class="w-12 h-16 rounded-md flex items-center justify-center mb-2"
             style="background-color: ${s.selected ? 'rgba(201,168,76,0.12)' : 'rgba(201,168,76,0.08)'}; border: 1px solid ${s.selected ? 'rgba(201,168,76,0.25)' : 'rgba(201,168,76,0.15)'};">
          <span class="herbal-display" style="font-size: 1.5rem; color: var(--herbal-accent-gold);">${s.key === 'single' ? 'Ⅰ' : s.key === 'three' ? 'Ⅲ' : s.key === 'five' ? 'Ⅴ' : '❤'}</span>
        </div>
        <h3 class="herbal-heading text-sm text-center" style="color: ${s.selected ? 'var(--herbal-accent-gold)' : 'var(--herbal-foreground)'};">${s.name}</h3>
        <p class="herbal-caption mt-0.5" style="font-size: 0.625rem; ${s.selected ? 'color: var(--herbal-accent-gold);' : ''}">${s.desc}</p>
      </div>
    `).join('');

    const drawnCards = state.phase === 'draw' || state.phase === 'reveal' || state.phase === 'interpret'
      ? this.buildTarotCardSlots(state) : '';

    const interpretationHTML = state.phase === 'interpret'
      ? this.buildTarotInterpretation(state) : '';

    return `
      <main class="min-h-screen pb-24 px-4 pt-4 max-w-md mx-auto">
        <!-- Header -->
        <section class="mb-5">
          <div class="flex items-center gap-3">
            <button class="w-9 h-9 rounded-full flex items-center justify-center bg-transparent border-none cursor-pointer" style="color: var(--herbal-muted-foreground);" data-back="divination">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
            </button>
            <div class="flex-1 text-center">
              <div class="flex items-center justify-center gap-2">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" stroke="#c9a84c" stroke-width="1.5" fill="none"/></svg>
                <h1 class="herbal-display text-2xl" style="color: var(--herbal-foreground);">塔罗牌</h1>
              </div>
              <p class="herbal-caption mt-0.5" style="color: var(--herbal-accent-gold); font-size: 0.6875rem; letter-spacing: 0.08em;">命运的低语</p>
            </div>
            <div class="w-9"></div>
          </div>
        </section>

        <!-- Mode Toggle -->
        <section class="mb-5">
          <div class="flex gap-2 p-1 rounded-full" style="background-color: var(--herbal-card); border: 1px solid var(--herbal-border);">
            <button class="flex-1 py-2 px-3 rounded-full text-center cursor-pointer transition-all duration-200 perspective-btn ${state.perspective === 'mystic' ? 'active' : ''}"
                    data-perspective="mystic" style="border: none; font-family: var(--herbal-font-serif); font-size: 0.8125rem; font-weight: 500;
                    ${state.perspective === 'mystic' ? 'background-color: var(--herbal-primary); color: var(--herbal-primary-foreground);' : 'background-color: transparent; color: var(--herbal-muted-foreground);'}">
              ${perspectiveLabels[0]}
            </button>
            <button class="flex-1 py-2 px-3 rounded-full text-center cursor-pointer transition-all duration-200 perspective-btn ${state.perspective === 'cp' ? 'active' : ''}"
                    data-perspective="cp" style="border: none; font-family: var(--herbal-font-serif); font-size: 0.8125rem; font-weight: 500;
                    ${state.perspective === 'cp' ? 'background-color: var(--herbal-primary); color: var(--herbal-primary-foreground);' : 'background-color: transparent; color: var(--herbal-muted-foreground);'}">
              ${perspectiveLabels[1]}
            </button>
          </div>
        </section>

        <!-- Spread Selection -->
        <section class="mb-5">
          <p class="herbal-caption mb-3" style="color: var(--herbal-accent-gold);">选择牌阵</p>
          <div class="flex gap-3 overflow-x-auto pb-2 no-scrollbar" style="-webkit-overflow-scrolling: touch;">
            ${spreadBtns}
          </div>
        </section>

        <!-- Wish Input (shown before draw) -->
        ${state.phase === 'input' ? `
        <section class="mb-5">
          <div class="herbal-specimen-card p-4 relative overflow-hidden">
            <p class="herbal-heading text-sm mb-3" style="color: var(--herbal-accent-gold);">在心中默念你的问题</p>
            <div class="rounded-lg p-3 mb-4" style="background-color: var(--herbal-input); border: 1px solid var(--herbal-border);">
              <input type="text" id="tarot-question" class="w-full bg-transparent border-none outline-none herbal-body text-sm" style="color: var(--herbal-foreground);" placeholder="在这里许下你的愿望或输入问题...">
            </div>
            <div class="text-center">
              <button class="herbal-btn-seal text-sm px-6" id="btn-shuffle">虔诚许愿，开始洗牌</button>
            </div>
          </div>
        </section>
        ` : ''}

        <!-- Shuffle indicator -->
        ${state.phase === 'shuffle' ? `
        <section class="mb-5 text-center">
          <div class="herbal-specimen-card p-8">
            <p class="herbal-heading text-lg" style="color: var(--herbal-accent-gold);">✨ 正在洗牌中...</p>
            <p class="herbal-body text-sm mt-2" style="color: var(--herbal-muted-foreground);">请静心感应，选择与你有缘的牌</p>
            <div class="mt-6">
              <button class="herbal-btn-seal text-sm px-6" id="btn-draw">感应完毕，开始抽牌</button>
            </div>
          </div>
        </section>
        ` : ''}

        <!-- Card Display -->
        ${drawnCards ? `
        <section class="mb-5">
          <p class="herbal-body text-sm text-center mb-4" style="color: var(--herbal-muted-foreground);">${state.phase === 'draw' ? '点击翻开牌面' : state.phase === 'reveal' ? '已翻开全部牌面' : '牌面解读'}</p>
          <div class="relative rounded-2xl p-6 pt-8 pb-8 overflow-hidden"
               style="background-color: rgba(37, 43, 30, 0.6); background-image: repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(201, 168, 76, 0.015) 3px, rgba(201, 168, 76, 0.015) 4px), repeating-linear-gradient(90deg, transparent, transparent 3px, rgba(201, 168, 76, 0.015) 3px, rgba(201, 168, 76, 0.015) 4px); border: 1px solid var(--herbal-border);">
            <div style="position:absolute;inset:4px;border:1px solid rgba(201,168,76,0.08);border-radius:14px;pointer-events:none;"></div>
            ${drawnCards}
          </div>
        </section>
        ` : ''}

        <!-- Reveal button -->
        ${state.phase === 'draw' ? `
        <section class="mb-5 text-center">
          <button class="herbal-btn-seal text-sm px-6" id="btn-reveal">翻开全部牌面</button>
        </section>
        ` : ''}

        <!-- Show interpretation button -->
        ${state.phase === 'reveal' ? `
        <section class="mb-5 text-center">
          <button class="herbal-btn-seal text-sm px-6" id="btn-interpret">查看解读</button>
        </section>
        ` : ''}

        <!-- Interpretation -->
        ${interpretationHTML}

        <!-- View full result -->
        ${state.phase === 'interpret' ? `
        <section class="mb-5 text-center">
          <button class="herbal-btn-seal text-sm px-6" id="btn-full-result">查看完整解读报告</button>
        </section>
        ` : ''}
      </main>
    `;
  },

  buildTarotCardSlots(state) {
    const spreadConfig = TAROT_SPREADS[state.spread] || TAROT_SPREADS.three;
    const rotations = state.spread === 'three' ? [-6, 0, 6]
      : state.spread === 'five' ? [-4, -2, 0, 2, 4]
      : state.spread === 'cp' ? [-3, -1, 0, 1, 3]
      : [0];

    return `
      <div class="flex items-center justify-center gap-2 flex-wrap">
        ${state.cards.map((card, i) => {
          const flipped = state.flipped[i];
          const isReversed = card.reversed;
          const rot = rotations[i] || 0;
          const posName = spreadConfig.positions[i] || `牌 ${i + 1}`;
          return `
            <div class="relative ${flipped ? 'card-container' : ''}" style="transform: rotate(${rot}deg); ${i === Math.floor(state.cards.length / 2) ? 'z-index: 2; transform: rotate(' + rot + 'deg) translateY(-4px);' : ''}">
              <div class="card-slot ${flipped ? 'drawn' : ''}" style="width: ${state.spread === 'five' ? '5rem' : '6rem'}; height: ${state.spread === 'five' ? '7.5rem' : '9rem'};"
                   data-card-index="${i}">
                ${!flipped ? `
                  <div class="w-full h-full rounded-lg flex flex-col items-center justify-center" style="background: linear-gradient(135deg, var(--herbal-card) 0%, var(--herbal-popover) 100%);">
                    <div style="position:absolute;inset:6px;border:1px solid rgba(201,168,76,0.2);border-radius:4px;pointer-events:none;"></div>
                    <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                      <path d="M14 4L22 14L14 24L6 14Z" stroke="var(--herbal-accent-gold)" stroke-width="0.8" opacity="0.4"/>
                      <path d="M14 8L19 14L14 20L9 14Z" stroke="var(--herbal-accent-gold)" stroke-width="0.6" opacity="0.3"/>
                      <circle cx="14" cy="14" r="2" stroke="var(--herbal-accent-gold)" stroke-width="0.6" opacity="0.3" fill="none"/>
                    </svg>
                    <span class="herbal-display text-sm mt-1" style="color: var(--herbal-accent-gold); opacity: 0.5;">?</span>
                  </div>
                ` : `
                  <div class="w-full h-full rounded-lg flex flex-col items-center justify-center p-2 text-center"
                       style="background: linear-gradient(135deg, var(--herbal-card) 0%, var(--herbal-popover) 100%); border: 1px solid var(--herbal-accent-gold);">
                    <span class="herbal-display" style="font-size: 0.65rem; color: var(--herbal-accent-gold);">${card.arcana === 'major' ? card.number : card.number}</span>
                    <span class="herbal-heading mt-1" style="font-size: 0.75rem; color: var(--herbal-foreground);">${card.name}</span>
                    ${isReversed ? '<span class="herbal-caption mt-0.5" style="font-size: 0.625rem; color: var(--herbal-accent-rose);">逆位</span>' : '<span class="herbal-caption mt-0.5" style="font-size: 0.625rem; color: var(--herbal-sage);">正位</span>'}
                    <p class="herbal-body mt-1" style="font-size: 0.625rem; color: var(--herbal-muted-foreground); line-height: 1.3;">${card.keywords.slice(0, 2).join(' · ')}</p>
                  </div>
                `}
              </div>
              <p class="herbal-caption text-center mt-2" style="font-size: 0.625rem; ${i === Math.floor(state.cards.length / 2) ? 'color: var(--herbal-accent-gold);' : ''}">${posName}</p>
            </div>
          `;
        }).join('')}
      </div>
    `;
  },

  buildTarotInterpretation(state) {
    return state.cards.map((card, i) => {
      const text = card.reversed ? card.meaning_rev : card.meaning_up;
      const posName = TAROT_SPREADS[state.spread].positions[i] || `牌 ${i + 1}`;
      return `
        <div class="herbal-specimen-card p-4 mb-3">
          <div class="flex items-start gap-3">
            <div class="w-10 h-14 rounded flex-shrink-0 flex items-center justify-center"
                 style="background-color: rgba(201, 168, 76, 0.1); border: 1px solid rgba(201, 168, 76, 0.2);">
              <span class="herbal-display" style="font-size: 0.75rem; color: var(--herbal-accent-gold);">${card.arcana === 'major' ? card.number : card.number}</span>
            </div>
            <div class="flex-1 min-w-0">
              <div class="flex items-center gap-2 mb-1">
                <span class="herbal-caption" style="font-size: 0.6rem; color: var(--herbal-muted-foreground);">${posName}</span>
                <h3 class="herbal-heading text-base" style="color: var(--herbal-accent-gold);">
                  ${card.name} ${card.arcana === 'major' ? `(${card.number})` : ''} · ${card.reversed ? '逆位' : '正位'}
                </h3>
              </div>
              <p class="herbal-body text-sm" style="color: var(--herbal-muted-foreground);">${text}</p>
              <div class="flex gap-1.5 mt-2 flex-wrap">
                ${card.keywords.map(k => `<span class="px-2 py-0.5 rounded-full herbal-caption" style="font-size: 0.6rem; background-color: rgba(201,168,76,0.08); color: var(--herbal-muted-foreground); border: 1px solid rgba(201,168,76,0.15);">${k}</span>`).join('')}
              </div>
            </div>
          </div>
        </div>
      `;
    }).join('');
  },

  bindTarotEvents(pageEl, state) {
    // Perspective toggle
    pageEl.querySelectorAll('.perspective-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        state.perspective = btn.dataset.perspective;
        this.renderTarot(pageEl, state);
      });
    });

    // Spread selection
    pageEl.querySelectorAll('[data-spread]').forEach(el => {
      el.addEventListener('click', () => {
        state.spread = el.dataset.spread;
        state.phase = 'input';
        this.renderTarot(pageEl, state);
      });
    });

    // Shuffle button
    const shuffleBtn = pageEl.querySelector('#btn-shuffle');
    if (shuffleBtn) {
      shuffleBtn.addEventListener('click', () => {
        const questionInput = pageEl.querySelector('#tarot-question');
        state.question = questionInput?.value || '';
        state.phase = 'shuffle';
        this.renderTarot(pageEl, state);
      });
    }

    // Draw button
    const drawBtn = pageEl.querySelector('#btn-draw');
    if (drawBtn) {
      drawBtn.addEventListener('click', () => {
        const spreadConfig = TAROT_SPREADS[state.spread];
        const count = spreadConfig.cards;
        // Pick random cards
        const shuffled = shuffle(TAROT_CARDS);
        state.cards = shuffled.slice(0, count).map(c => ({
          ...c,
          reversed: chance(0.3), // 30% chance of reversed
        }));
        state.flipped = new Array(count).fill(false);
        state.phase = 'draw';
        this.renderTarot(pageEl, state);
      });
    }

    // Card click to flip
    pageEl.addEventListener('click', (e) => {
      const cardSlot = e.target.closest('[data-card-index]');
      if (cardSlot && state.phase === 'draw') {
        const idx = parseInt(cardSlot.dataset.cardIndex);
        state.flipped[idx] = !state.flipped[idx];
        this.renderTarot(pageEl, state);
      }
    });

    // Reveal all
    const revealBtn = pageEl.querySelector('#btn-reveal');
    if (revealBtn) {
      revealBtn.addEventListener('click', () => {
        state.flipped = state.flipped.map(() => true);
        state.phase = 'reveal';
        this.renderTarot(pageEl, state);
      });
    }

    // Interpret
    const interpretBtn = pageEl.querySelector('#btn-interpret');
    if (interpretBtn) {
      interpretBtn.addEventListener('click', () => {
        state.phase = 'interpret';
        this.renderTarot(pageEl, state);

        // Save to history
        const reading = {
          id: uid(),
          type: 'tarot',
          spread: state.spread,
          cards: state.cards,
          question: state.question,
          timestamp: new Date().toISOString(),
        };
        this.currentReading = reading;
        this.history.unshift(reading);
        this.saveState();
      });
    }

    // Full result
    const resultBtn = pageEl.querySelector('#btn-full-result');
    if (resultBtn) {
      resultBtn.addEventListener('click', () => {
        this.navigate('result', this.currentReading);
      });
    }
  },

  // ===== LENORMAND PAGE =====
  initLenormand(data) {
    const pageEl = document.getElementById('page-lenormand');
    if (!pageEl) return;

    const state = {
      spread: 'line3',
      question: '',
      cards: [],
      flipped: [],
      phase: 'input', // input | drawn | interpret
    };
    pageEl._state = state;
    this.renderLenormand(pageEl, state);
  },

  renderLenormand(pageEl, state) {
    const spreadOptions = [
      { key: 'line3', name: '三张线型', desc: '3-card line', icon: '⋯' },
      { key: 'line5', name: '五张线型', desc: '5-card line', icon: '⋯⋯' },
      { key: 'grid9', name: '九宫格', desc: 'Grand Tableau', icon: '⊞' },
    ];

    pageEl.innerHTML = `
      <main class="max-w-md mx-auto px-4 pt-6 pb-24">
        <header class="flex items-center justify-between mb-6">
          <div>
            <div class="flex items-center gap-2 mb-1">
              <h1 class="herbal-display text-2xl" style="color: var(--herbal-foreground);">雷诺曼</h1>
            </div>
            <p class="herbal-caption" style="color: var(--herbal-muted-foreground);">日常预言花园</p>
          </div>
          <button class="w-9 h-9 rounded-full flex items-center justify-center bg-transparent border-none cursor-pointer" style="color: var(--herbal-muted-foreground);" data-back="divination">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><polyline points="15 18 9 12 15 6"/></svg>
          </button>
        </header>

        <!-- Spread Selector -->
        <section class="mb-6">
          <div class="flex gap-3 overflow-x-auto no-scrollbar pb-1">
            ${spreadOptions.map(s => `
              <button class="flex-shrink-0 w-[7.5rem] p-3 flex flex-col items-center gap-2 cursor-pointer spread-option ${state.spread === s.key ? 'selected' : 'herbal-specimen-card'}"
                      data-lenormand-spread="${s.key}">
                <span class="herbal-display text-xl" style="color: var(--herbal-accent-gold);">${s.icon}</span>
                <span class="herbal-heading text-sm" style="color: var(--herbal-foreground);">${s.name}</span>
                <span class="text-xs" style="color: var(--herbal-muted-foreground);">${s.desc}</span>
              </button>
            `).join('')}
          </div>
        </section>

        <!-- Question Input -->
        ${state.phase === 'input' ? `
        <section class="mb-6">
          <textarea id="lenormand-question" class="w-full rounded-lg p-3 text-sm herbal-body resize-none" style="border: 1px solid var(--herbal-border); background: var(--herbal-input); color: var(--herbal-foreground);"
                    rows="3" placeholder="描述你想了解的日常问题..."></textarea>
          <div class="flex justify-end mt-3">
            <button class="herbal-btn-seal text-sm" id="btn-lenormand-draw">抽牌</button>
          </div>
        </section>
        ` : ''}

        <!-- Cards Display -->
        ${state.phase === 'drawn' || state.phase === 'interpret' ? `
        <section class="mb-6">
          <div class="flex items-center justify-between mb-3">
            <h2 class="herbal-heading text-base" style="color: var(--herbal-foreground);">牌阵解读</h2>
            <span class="herbal-caption text-xs">${state.cards.length} / 36</span>
          </div>
          <div class="flex gap-3 justify-center flex-wrap">
            ${state.cards.map((card, i) => `
              <div class="card-slot ${state.flipped[i] ? 'drawn' : ''}" data-lenormand-card="${i}"
                   style="width: 5.5rem; height: 8rem; ${state.flipped[i] ? '' : 'cursor: pointer;'}">
                ${!state.flipped[i] ? `
                  <div class="w-full h-full rounded-lg flex flex-col items-center justify-center" style="background: linear-gradient(135deg, var(--herbal-card) 0%, var(--herbal-popover) 100%);">
                    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" style="color: var(--herbal-accent-gold); opacity: 0.3;">
                      <path d="M10 2L18 10L10 18L2 10Z" stroke="currentColor" stroke-width="0.8"/>
                    </svg>
                    <span class="herbal-display text-lg mt-1" style="color: var(--herbal-accent-gold); opacity: 0.5;">?</span>
                  </div>
                ` : `
                  <div class="w-full h-full rounded-lg flex flex-col items-center justify-center p-2 text-center"
                       style="background: var(--herbal-card); border: 1px solid var(--herbal-accent-gold);">
                    <span class="herbal-display" style="font-size: 0.8rem; color: var(--herbal-accent-gold);">${card.id}</span>
                    <span class="herbal-heading mt-1" style="font-size: 0.85rem; color: var(--herbal-foreground);">${card.name}</span>
                    <span class="herbal-caption mt-0.5" style="font-size: 0.625rem;">${card.name_en}</span>
                  </div>
                `}
              </div>
            `).join('')}
          </div>
          ${state.phase === 'drawn' ? `
          <div class="text-center mt-4">
            <button class="herbal-btn-seal text-sm" id="btn-lenormand-interpret">查看解读</button>
          </div>
          ` : ''}
        </section>
        ` : ''}

        <!-- Interpretation -->
        ${state.phase === 'interpret' ? this.buildLenormandInterpretation(state) : ''}

        ${state.phase === 'interpret' ? `
        <section class="mb-5 text-center">
          <button class="herbal-btn-seal text-sm px-6" id="btn-lenormand-full-result">查看完整解读报告</button>
        </section>
        ` : ''}
      </main>
    `;

    this.bindLenormandEvents(pageEl, state);
  },

  buildLenormandInterpretation(state) {
    const spreadConfig = LENORMAND_SPREADS[state.spread];
    return `
      <section class="mb-6">
        <h2 class="herbal-heading text-base mb-3" style="color: var(--herbal-accent-gold);">解读释义</h2>
        <div class="flex flex-col gap-3">
          ${state.cards.map((card, i) => `
            <div class="herbal-specimen-card p-4 flex items-start gap-3">
              <span class="flex-shrink-0 w-2.5 h-2.5 rounded-full mt-1.5" style="background-color: var(--herbal-sage);"></span>
              <div class="flex-1 min-w-0">
                <div class="flex items-baseline gap-2 mb-1">
                  <span class="herbal-heading text-base" style="color: var(--herbal-foreground);">${card.name}</span>
                  <span class="herbal-caption text-xs">(${card.id}) · ${spreadConfig.positions[i] || ''}</span>
                </div>
                <p class="herbal-body text-sm" style="color: var(--herbal-muted-foreground);">${card.meaning}</p>
              </div>
            </div>
          `).join('')}
        </div>
      </section>
    `;
  },

  bindLenormandEvents(pageEl, state) {
    // Spread selection
    pageEl.querySelectorAll('[data-lenormand-spread]').forEach(el => {
      el.addEventListener('click', () => {
        state.spread = el.dataset.lenormandSpread;
        state.phase = 'input';
        this.renderLenormand(pageEl, state);
      });
    });

    // Draw button
    const drawBtn = pageEl.querySelector('#btn-lenormand-draw');
    if (drawBtn) {
      drawBtn.addEventListener('click', () => {
        const question = pageEl.querySelector('#lenormand-question')?.value || '';
        state.question = question;
        const spreadConfig = LENORMAND_SPREADS[state.spread];
        const count = spreadConfig.cards;
        state.cards = shuffle(LENORMAND_CARDS).slice(0, count);
        state.flipped = new Array(count).fill(false);
        state.phase = 'drawn';
        this.renderLenormand(pageEl, state);
      });
    }

    // Card click to flip
    pageEl.addEventListener('click', (e) => {
      const card = e.target.closest('[data-lenormand-card]');
      if (card && state.phase === 'drawn') {
        const idx = parseInt(card.dataset.lenormandCard);
        state.flipped[idx] = !state.flipped[idx];
        this.renderLenormand(pageEl, state);
      }
    });

    // Interpret
    const interpretBtn = pageEl.querySelector('#btn-lenormand-interpret');
    if (interpretBtn) {
      interpretBtn.addEventListener('click', () => {
        state.flipped = state.flipped.map(() => true);
        state.phase = 'interpret';
        this.renderLenormand(pageEl, state);

        const reading = {
          id: uid(),
          type: 'lenormand',
          spread: state.spread,
          cards: state.cards,
          question: state.question,
          timestamp: new Date().toISOString(),
        };
        this.currentReading = reading;
        this.history.unshift(reading);
        this.saveState();
      });
    }

    // Full result
    const resultBtn = pageEl.querySelector('#btn-lenormand-full-result');
    if (resultBtn) {
      resultBtn.addEventListener('click', () => {
        this.navigate('result', this.currentReading);
      });
    }
  },

  // ===== ASTRO DICE PAGE =====
  initAstroDice(data) {
    const pageEl = document.getElementById('page-astrodice');
    if (!pageEl) return;

    const state = {
      question: '',
      result: null, // { planet, sign, house }
      phase: 'input', // input | rolled | interpret
    };
    pageEl._state = state;
    this.renderAstroDice(pageEl, state);
  },

  renderAstroDice(pageEl, state) {
    pageEl.innerHTML = `
      <main class="max-w-md mx-auto px-4 pb-24 pt-6">
        <header class="text-center mb-6">
          <div class="flex items-center justify-between">
            <button class="w-9 h-9 rounded-full flex items-center justify-center bg-transparent border-none cursor-pointer" style="color: var(--herbal-muted-foreground);" data-back="divination">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><polyline points="15 18 9 12 15 6"/></svg>
            </button>
            <div>
              <div class="flex items-center justify-center gap-2 mb-1">
                <svg class="w-5 h-5" viewBox="0 0 20 20" fill="var(--herbal-accent-gold)"><path d="M10 1l2.2 5.4 5.8.5-4.4 3.6 1.3 5.5L10 13.3 5.1 16l1.3-5.5L2 6.9l5.8-.5z"/></svg>
                <h1 class="herbal-display text-3xl" style="color: var(--herbal-foreground);">星骰</h1>
                <svg class="w-5 h-5" viewBox="0 0 20 20" fill="var(--herbal-accent-gold)"><path d="M10 1l2.2 5.4 5.8.5-4.4 3.6 1.3 5.5L10 13.3 5.1 16l1.3-5.5L2 6.9l5.8-.5z"/></svg>
              </div>
              <p class="herbal-caption" style="color: var(--herbal-muted-foreground);">命运骰子</p>
            </div>
            <div class="w-9"></div>
          </div>
        </header>

        ${state.phase === 'input' ? `
        <section class="herbal-specimen-card p-5 mb-8">
          <label class="herbal-heading text-sm block mb-2" style="color: var(--herbal-muted-foreground);">输入你的问题</label>
          <input id="astro-question" type="text" placeholder="写下你的快速问题..."
                 class="w-full rounded-md border px-3 py-2.5 text-sm herbal-body focus:outline-none"
                 style="background: var(--herbal-input); color: var(--herbal-foreground); border-color: var(--herbal-border);">
          <p class="herbal-caption mt-2 opacity-75" style="font-size: 11px; color: var(--herbal-muted-foreground);">适合闭合性问题，如：TA今天想我了吗？</p>
          <div class="flex justify-center mt-4">
            <button class="herbal-btn-seal text-sm" id="btn-roll-dice">投掷星骰</button>
          </div>
        </section>
        ` : ''}

        ${state.result ? `
        <section class="mb-8">
          <div class="relative w-full aspect-square max-w-[280px] mx-auto flex items-center justify-center">
            <!-- Planet Die -->
            <div class="absolute top-2 left-1/2 z-10" style="transform: translateX(-50%) rotate(-6deg);">
              <div class="w-[88px] h-[88px] rounded-full flex flex-col items-center justify-center dice-rolling"
                   style="background: var(--herbal-card); border: 3px solid var(--herbal-sage); box-shadow: 0 4px 12px rgba(0,0,0,0.08), inset 0 2px 4px rgba(135,160,135,0.15);">
                <span class="text-2xl" style="color: var(--herbal-sage);">${state.result.planet.symbol}</span>
                <span class="herbal-caption mt-1" style="font-size: 10px; color: var(--herbal-sage);">${state.result.planet.name}</span>
              </div>
              <p class="herbal-caption text-center mt-1.5" style="font-size: 9px; color: var(--herbal-muted-foreground);">行星骰</p>
            </div>

            <!-- Sign Die -->
            <div class="absolute bottom-8 left-2 z-0 dice-rolling" style="transform: rotate(4deg); animation-delay: 0.15s;">
              <div class="w-[88px] h-[88px] rounded-full flex flex-col items-center justify-center"
                   style="background: var(--herbal-card); border: 3px solid var(--herbal-accent-gold); box-shadow: 0 4px 12px rgba(0,0,0,0.08), inset 0 2px 4px rgba(201,168,76,0.15);">
                <span class="text-2xl" style="color: var(--herbal-accent-gold);">${state.result.sign.symbol}</span>
                <span class="herbal-caption mt-1" style="font-size: 10px; color: var(--herbal-accent-gold);">${state.result.sign.name}</span>
              </div>
              <p class="herbal-caption text-center mt-1.5" style="font-size: 9px; color: var(--herbal-muted-foreground);">星座骰</p>
            </div>

            <!-- House Die -->
            <div class="absolute bottom-8 right-2 z-0 dice-rolling" style="transform: rotate(-3deg); animation-delay: 0.3s;">
              <div class="w-[88px] h-[88px] rounded-full flex flex-col items-center justify-center"
                   style="background: var(--herbal-card); border: 3px solid var(--herbal-accent-rose); box-shadow: 0 4px 12px rgba(0,0,0,0.08), inset 0 2px 4px rgba(196,139,122,0.15);">
                <span class="herbal-display text-lg" style="color: var(--herbal-accent-rose);">${state.result.house.number}宫</span>
                <span class="herbal-caption mt-0.5" style="font-size: 9px; color: var(--herbal-accent-rose);">${state.result.house.area}</span>
              </div>
              <p class="herbal-caption text-center mt-1.5" style="font-size: 9px; color: var(--herbal-muted-foreground);">宫位骰</p>
            </div>
          </div>
        </section>
        ` : ''}

        ${state.result ? `
        <section class="herbal-specimen-card p-5 mb-6">
          <h2 class="herbal-heading text-base mb-3" style="color: var(--herbal-accent-gold);">综合解读</h2>
          <p class="herbal-body text-sm leading-relaxed mb-1" style="color: var(--herbal-foreground);">
            <span class="herbal-heading" style="color: var(--herbal-sage);">${state.result.planet.name}</span>
            落入
            <span class="herbal-heading" style="color: var(--herbal-accent-gold);">${state.result.sign.name}</span>
            <span class="herbal-heading" style="color: var(--herbal-accent-rose);">${state.result.house.name}</span>
          </p>
          <p class="herbal-body text-sm leading-relaxed opacity-90" style="color: var(--herbal-foreground);">
            ${interpretAstroDice(state.result.planet, state.result.sign, state.result.house)}
          </p>
          <div class="flex justify-center mt-5">
            <button class="herbal-btn-seal text-xs px-5 py-2" id="btn-astro-full-result">查看完整解读</button>
          </div>
        </section>
        ` : ''}

        ${state.phase !== 'input' ? `
        <section class="text-center mb-6">
          <button class="herbal-btn-seal text-sm" id="btn-astro-reroll">重新投掷</button>
        </section>
        ` : ''}
      </main>
    `;

    this.bindAstroDiceEvents(pageEl, state);
  },

  bindAstroDiceEvents(pageEl, state) {
    const rollBtn = pageEl.querySelector('#btn-roll-dice');
    if (rollBtn) {
      rollBtn.addEventListener('click', () => {
        const question = pageEl.querySelector('#astro-question')?.value || '';
        state.question = question;
        state.result = {
          planet: ASTRO_DICE.planets[randomInt(0, ASTRO_DICE.planets.length - 1)],
          sign: ASTRO_DICE.signs[randomInt(0, ASTRO_DICE.signs.length - 1)],
          house: ASTRO_DICE.houses[randomInt(0, ASTRO_DICE.houses.length - 1)],
        };
        state.phase = 'rolled';
        this.renderAstroDice(pageEl, state);

        // Re-trigger roll animation
        setTimeout(() => {
          pageEl.querySelectorAll('.dice-rolling').forEach(el => {
            el.classList.remove('dice-rolling');
            void el.offsetWidth;
            el.classList.add('dice-rolling');
          });
        }, 50);

        const reading = {
          id: uid(),
          type: 'astrodice',
          result: state.result,
          question: state.question,
          timestamp: new Date().toISOString(),
        };
        this.currentReading = reading;
        this.history.unshift(reading);
        this.saveState();
      });
    }

    const rerollBtn = pageEl.querySelector('#btn-astro-reroll');
    if (rerollBtn) {
      rerollBtn.addEventListener('click', () => {
        state.phase = 'input';
        state.result = null;
        this.renderAstroDice(pageEl, state);
      });
    }

    const fullResultBtn = pageEl.querySelector('#btn-astro-full-result');
    if (fullResultBtn) {
      fullResultBtn.addEventListener('click', () => {
        this.navigate('result', this.currentReading);
      });
    }
  },

  // ===== CP PORTAL =====
  initCP(data) {
    const pageEl = document.getElementById('page-cp');
    if (!pageEl) return;

    const state = {
      personA: this.userProfile || { name: '我自己', birthday: '1995-03-15', sunSign: '双鱼座' },
      personB: { name: '小A', birthday: '1998-07-22', sunSign: '巨蟹座' },
      selectedReading: null,
      result: null,
    };
    pageEl._state = state;
    this.renderCP(pageEl, state);
  },

  renderCP(pageEl, state) {
    pageEl.innerHTML = `
      <main class="min-h-screen pb-24 px-4 pt-6 max-w-md mx-auto">

        <!-- Header -->
        <section class="text-center mb-5">
          <div class="flex justify-center mb-2">
            <div class="w-14 h-14 rounded-full flex items-center justify-center"
                 style="background: linear-gradient(135deg, rgba(196,139,122,0.15), rgba(196,139,122,0.08)); border: 2px solid rgba(196,139,122,0.25);">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="var(--herbal-accent-rose)" opacity="0.7">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
              </svg>
            </div>
          </div>
          <h1 class="herbal-display text-2xl mb-1" style="color: var(--herbal-accent-rose);">糖分工厂</h1>
          <p class="herbal-body text-sm" style="color: var(--herbal-muted-foreground);">CP测算与嗑糖大厂</p>
        </section>

        <!-- Person Selector -->
        <section class="mb-5">
          <div class="flex items-stretch gap-0">
            <div class="flex-1 herbal-specimen-card-rose p-4 flex flex-col items-center text-center cursor-pointer transition-transform duration-300 hover:scale-[1.02]" id="cp-person-a">
              <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium mb-3"
                    style="background-color: rgba(196,139,122,0.2); color: var(--herbal-accent-rose);">甲方</span>
              <div class="person-avatar rose-grad mb-2">${state.personA.name[0]}</div>
              <h3 class="herbal-heading text-sm" style="color: var(--herbal-foreground);">${state.personA.name}</h3>
              <p class="herbal-caption" style="font-size: 0.625rem;">${state.personA.sunSign} · ${state.personA.birthday}</p>
            </div>
            <div class="flex-shrink-0 w-10 flex items-center justify-center">
              <div class="w-8 h-8 rounded-full flex items-center justify-center"
                   style="background-color: rgba(196,139,122,0.1); border: 1px solid rgba(196,139,122,0.2);">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--herbal-accent-rose)" stroke-width="1.8">
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                </svg>
              </div>
            </div>
            <div class="flex-1 herbal-specimen-card-rose p-4 flex flex-col items-center text-center cursor-pointer transition-transform duration-300 hover:scale-[1.02]" id="cp-person-b">
              <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium mb-3"
                    style="background-color: rgba(135,160,135,0.15); color: var(--herbal-sage);">乙方</span>
              <div class="person-avatar sage-grad mb-2">${state.personB.name[0]}</div>
              <h3 class="herbal-heading text-sm" style="color: var(--herbal-foreground);">${state.personB.name}</h3>
              <p class="herbal-caption" style="font-size: 0.625rem;">${state.personB.sunSign} · ${state.personB.birthday}</p>
            </div>
          </div>
        </section>

        <!-- Reading Types with Rose Accents -->
        <section class="mb-6 flex flex-col gap-3">
          <div class="cp-reading-card" data-cp-type="synastry" style="border-color: rgba(196,139,122,0.2);">
            <div class="reading-icon" style="background-color: rgba(196,139,122,0.12); border: 1px solid rgba(196,139,122,0.25);">
              <span style="font-size: 1.25rem;">☉</span>
            </div>
            <div class="flex-1 min-w-0">
              <h3 class="herbal-heading text-base" style="color: var(--herbal-foreground);">星盘合盘</h3>
              <p class="herbal-body text-sm" style="color: var(--herbal-muted-foreground);">比较你们的星盘相位</p>
            </div>
            <button class="herbal-btn-rose">开始测算</button>
          </div>
          <div class="cp-reading-card" data-cp-type="star" style="border-color: rgba(196,139,122,0.2);">
            <div class="reading-icon" style="background-color: rgba(196,139,122,0.1); border: 1px solid rgba(196,139,122,0.2);">
              <span style="font-size: 1.25rem;">⭐</span>
            </div>
            <div class="flex-1 min-w-0">
              <h3 class="herbal-heading text-base" style="color: var(--herbal-foreground);">星宿关系</h3>
              <p class="herbal-body text-sm" style="color: var(--herbal-muted-foreground);">27星宿关系分析</p>
            </div>
            <button class="herbal-btn-rose">开始测算</button>
          </div>
          <div class="cp-reading-card" data-cp-type="comprehensive"
               style="border-color: rgba(196,139,122,0.35); background: linear-gradient(135deg, rgba(196,139,122,0.06) 0%, rgba(196,139,122,0.02) 100%);">
            <div class="reading-icon" style="background-color: rgba(196,139,122,0.18); border: 1px solid rgba(196,139,122,0.35);">
              <span style="font-size: 1.25rem;">📜</span>
            </div>
            <div class="flex-1 min-w-0">
              <h3 class="herbal-heading text-base" style="color: var(--herbal-foreground);">综合CP报告</h3>
              <p class="herbal-body text-sm" style="color: var(--herbal-muted-foreground);">AI综合深度报告</p>
            </div>
            <button class="herbal-btn-rose">开始测算</button>
          </div>
        </section>

        ${state.result ? this.buildCPResult(state) : ''}
      </main>
    `;

    this.bindCPEvents(pageEl, state);
  },

  buildCPResult(state) {
    const r = state.result;
    return `
      <section class="mb-6">
        <div class="herbal-specimen-card p-5">
          <h2 class="herbal-heading text-lg text-center mb-4" style="color: var(--herbal-accent-gold);">
            ${state.personA.name} ❤ ${state.personB.name}
          </h2>
          <!-- Scores -->
          <div class="grid grid-cols-2 gap-3 mb-4">
            <div class="p-3 rounded-lg" style="background-color: rgba(201,168,76,0.1); border: 1px solid rgba(201,168,76,0.15);">
              <span class="herbal-caption block mb-2" style="font-size: 0.7rem;">甜度指数</span>
              <div class="sugar-bar"><div class="sugar-bar-fill" style="width: ${r.sweetness}%; background: linear-gradient(90deg, #c48b7a, #e0a898);"></div></div>
              <span class="block text-right mt-1 herbal-caption" style="font-size: 0.65rem;">${r.sweetness}%</span>
            </div>
            <div class="p-3 rounded-lg" style="background-color: rgba(135,160,135,0.1); border: 1px solid rgba(135,160,135,0.15);">
              <span class="herbal-caption block mb-2" style="font-size: 0.7rem;">默契指数</span>
              <div class="sugar-bar"><div class="sugar-bar-fill" style="width: ${r.harmony}%; background: linear-gradient(90deg, #87a087, #a8c4a8);"></div></div>
              <span class="block text-right mt-1 herbal-caption" style="font-size: 0.65rem;">${r.harmony}%</span>
            </div>
          </div>
          <!-- Star Relation -->
          <div class="p-3 rounded-lg mb-3 text-center"
               style="background-color: rgba(201,168,76,0.08); border: 1px solid rgba(201,168,76,0.15);">
            <span class="herbal-caption" style="font-size: 0.65rem; color: var(--herbal-muted-foreground);">星宿关系</span>
            <p class="herbal-heading text-lg mt-1" style="color: var(--herbal-accent-gold);">${r.starRelation.name}</p>
            <p class="herbal-body text-sm mt-1" style="color: var(--herbal-muted-foreground);">${r.starRelation.desc}</p>
          </div>
          <div class="text-center">
            <button class="herbal-btn-seal text-sm px-6" id="btn-cp-full-result">查看完整报告</button>
          </div>
        </div>
      </section>
    `;
  },

  bindCPEvents(pageEl, state) {
    // Reading type click
    pageEl.querySelectorAll('[data-cp-type]').forEach(el => {
      el.addEventListener('click', () => {
        const type = el.dataset.cpType;
        state.result = {
          type,
          sweetness: randomInt(60, 98),
          harmony: randomInt(55, 95),
          challenge: randomInt(20, 60),
          starRelation: calcStarRelation(state.personA, state.personB),
        };
        state.selectedReading = type;
        this.renderCP(pageEl, state);

        const reading = {
          id: uid(),
          type: 'cp',
          subtype: type,
          personA: state.personA,
          personB: state.personB,
          result: state.result,
          timestamp: new Date().toISOString(),
        };
        this.currentReading = reading;
        this.history.unshift(reading);
        this.saveState();
      });
    });

    // Full result
    const fullBtn = pageEl.querySelector('#btn-cp-full-result');
    if (fullBtn) {
      fullBtn.addEventListener('click', () => {
        this.navigate('result', this.currentReading);
      });
    }
  },

  // ===== RESULT PAGE =====
  initResult(data) {
    const pageEl = document.getElementById('page-result');
    if (!pageEl) return;

    const reading = data || this.currentReading || (this.history.length > 0 ? this.history[0] : null);
    if (!reading) return;

    this.renderResult(pageEl, reading);
  },

  renderResult(pageEl, reading) {
    const isTarot = reading.type === 'tarot';
    const isLenormand = reading.type === 'lenormand';
    const isAstro = reading.type === 'astrodice';
    const isCP = reading.type === 'cp';

    let contentHTML = '';
    if (isTarot) {
      contentHTML = this.buildTarotResultContent(reading);
    } else if (isLenormand) {
      contentHTML = this.buildLenormandResultContent(reading);
    } else if (isAstro) {
      contentHTML = this.buildAstroResultContent(reading);
    } else if (isCP) {
      contentHTML = this.buildCPResultContent(reading);
    }

    pageEl.innerHTML = `
      <main class="min-h-screen" style="background: linear-gradient(180deg, #d4c5a0 0%, #c9b898 40%, #c4b290 100%);">
        <div class="fixed top-0 left-0 right-0 h-5 z-30 pointer-events-none" style="background: linear-gradient(180deg, #b8a880 0%, transparent 100%);"></div>
        <button class="fixed top-4 left-4 z-40 w-9 h-9 flex items-center justify-center rounded-full cursor-pointer"
                style="background-color: rgba(180,168,128,0.6); backdrop-filter: blur(8px); border: 1px solid rgba(201,168,76,0.2);"
                data-back="${reading.type === 'cp' ? 'cp' : reading.type}">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#3a2d1a" stroke-width="2"><path d="M19 12H5"/><polyline points="12 19 5 12 12 5"/></svg>
        </button>

        <section class="relative">
          <div class="relative h-40 overflow-hidden" style="background: linear-gradient(180deg, #c4b290 0%, #d4c5a0 60%, #f0e8d4 100%);">
            <div class="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
              <h1 class="herbal-display text-2xl" style="color: #3a2d1a;">秘典报告</h1>
              <p class="herbal-caption mt-2" style="color: #8b7355; font-size: 0.75rem; letter-spacing: 0.08em;">
                ${formatDate(new Date(reading.timestamp))} · ${reading.type === 'tarot' ? '塔罗' : reading.type === 'lenormand' ? '雷诺曼' : reading.type === 'astrodice' ? '星骰' : 'CP测算'}
              </p>
            </div>
          </div>
        </section>

        <div class="px-4 max-w-md mx-auto -mt-4 relative z-10">
          ${contentHTML}

          <!-- Share CTA -->
          <section class="mb-8 pt-2 pb-8">
            <div class="flex flex-col items-center gap-4">
              <button class="herbal-btn-seal px-8 py-3 text-sm">生成分享海报</button>
              <button class="bg-transparent border-none cursor-pointer herbal-caption" style="color: #8b7355; font-size: 0.8rem; text-decoration: underline;">保存到档案库</button>
              <p class="herbal-caption" style="font-size: 0.65rem; color: #a09880;">长按保存精美海报至相册</p>
            </div>
          </section>
        </div>

        <div class="h-6" style="background: linear-gradient(0deg, #b8a880 0%, transparent 100%);"></div>
      </main>
    `;
  },

  buildTarotResultContent(reading) {
    const spreadConfig = TAROT_SPREADS[reading.spread] || TAROT_SPREADS.three;
    const cardsHTML = reading.cards.map((card, i) => `
      <div class="result-parchment mb-4">
        <div class="flex items-center gap-2 mb-3">
          <span class="herbal-caption" style="font-size: 0.65rem; color: #8b7355;">${spreadConfig.positions[i]}</span>
          <div class="w-4 h-px" style="background-color: #c9bda0;"></div>
          <span class="herbal-heading text-sm" style="color: #3a2d1a;">${card.name} (${card.arcana === 'major' ? card.number : card.number}) · ${card.reversed ? '逆位' : '正位'}</span>
        </div>
        <p class="herbal-body text-sm mb-3" style="color: #4a4538; font-family: var(--herbal-font-serif); line-height: 1.8;">${card.reversed ? card.meaning_rev : card.meaning_up}</p>
        <div class="flex gap-2 flex-wrap">
          ${card.keywords.map(k => `<span class="px-2.5 py-0.5 rounded-full herbal-caption" style="font-size: 0.625rem; background-color: rgba(201,168,76,0.12); color: #8b7355; border: 1px solid rgba(201,168,76,0.2);">${k}</span>`).join('')}
        </div>
      </div>
    `).join('');

    return `
      <!-- Scores -->
      <section class="mb-6">
        <div class="result-parchment">
          <h2 class="herbal-heading text-lg mb-4" style="color: #3a2d1a;">综合评分</h2>
          <div class="grid grid-cols-2 gap-3">
            <div class="p-3 rounded-lg" style="background-color: rgba(201,168,76,0.1);">
              <span class="herbal-caption block mb-2" style="font-size: 0.7rem; color: #6b5d40;">能量指数</span>
              <div class="sugar-bar"><div class="sugar-bar-fill" style="width: ${randomInt(55, 95)}%; background: linear-gradient(90deg, #c9a84c, #e8c95a);"></div></div>
            </div>
            <div class="p-3 rounded-lg" style="background-color: rgba(135,160,135,0.1);">
              <span class="herbal-caption block mb-2" style="font-size: 0.7rem; color: #4a5a4a;">灵性指数</span>
              <div class="sugar-bar"><div class="sugar-bar-fill" style="width: ${randomInt(60, 98)}%; background: linear-gradient(90deg, #87a087, #a8c4a8);"></div></div>
            </div>
          </div>
        </div>
      </section>

      <!-- Card Readings -->
      <section class="mb-6">
        <div class="botanic-divider">
          <span class="herbal-heading text-base whitespace-nowrap" style="color: #3a2d1a;">牌面解读</span>
        </div>
        ${cardsHTML}
      </section>

      <!-- Deep Reading -->
      <section class="mb-6">
        <div class="botanic-divider">
          <span class="herbal-heading text-base whitespace-nowrap" style="color: #3a2d1a;">深度解读</span>
        </div>
        <div class="result-parchment">
          <p class="herbal-body text-sm mb-4" style="color: #4a4538; font-family: var(--herbal-font-serif); line-height: 1.9;">
            综合${reading.cards.length}张牌的整体能量来看，你正处于一个重要的生命阶段。
            ${reading.cards.map(c => c.name).join('、')}的排列组合揭示了一个关于成长与蜕变的叙事。
          </p>
          <div class="my-5 pl-4 py-3" style="border-left: 3px solid #c9a84c; background-color: rgba(201,168,76,0.06);">
            <p class="herbal-heading text-sm italic" style="color: #6b5d30; line-height: 1.8;">宇宙正在为你铺设一条新的道路，勇敢地迈出第一步吧。</p>
          </div>
          <p class="herbal-body text-sm" style="color: #4a4538; font-family: var(--herbal-font-serif); line-height: 1.9;">
            建议你在接下来的一周内，保持对直觉的敏感度。相信这个过程，你值得这份来自宇宙的温柔指引。
          </p>
        </div>
      </section>
    `;
  },

  buildLenormandResultContent(reading) {
    return this.buildTarotResultContent({ ...reading, cards: reading.cards.map(c => ({ ...c, arcana: 'minor', number: c.id, reversed: false, meaning_up: c.meaning, keywords: c.keywords })) });
  },

  buildAstroResultContent(reading) {
    return `
      <section class="mb-6">
        <div class="result-parchment">
          <h2 class="herbal-heading text-lg mb-4" style="color: #3a2d1a;">综合解读</h2>
          <p class="herbal-body text-sm mb-4" style="color: #4a4538; font-family: var(--herbal-font-serif); line-height: 1.9;">
            ${interpretAstroDice(reading.result.planet, reading.result.sign, reading.result.house)}
          </p>
          <div class="my-5 pl-4 py-3" style="border-left: 3px solid #c9a84c; background-color: rgba(201,168,76,0.06);">
            <p class="herbal-heading text-sm italic" style="color: #6b5d30; line-height: 1.8;">相信星骰给你的指引，它是来自宇宙的温柔信号。</p>
          </div>
        </div>
      </section>
    `;
  },

  buildCPResultContent(reading) {
    const r = reading.result;
    return `
      <section class="mb-6">
        <div class="result-parchment">
          <h2 class="herbal-heading text-lg mb-4 text-center" style="color: #3a2d1a;">
            ${reading.personA.name} ❤ ${reading.personB.name}
          </h2>
          <div class="grid grid-cols-2 gap-3 mb-4">
            <div class="p-3 rounded-lg" style="background-color: rgba(196,139,122,0.1);">
              <span class="herbal-caption block mb-2" style="font-size: 0.7rem;">甜度指数</span>
              <div class="sugar-bar"><div class="sugar-bar-fill" style="width: ${r.sweetness}%; background: linear-gradient(90deg, #c48b7a, #e0a898);"></div></div>
              <span class="block text-right mt-1" style="font-size: 0.65rem;">${r.sweetness}%</span>
            </div>
            <div class="p-3 rounded-lg" style="background-color: rgba(135,160,135,0.1);">
              <span class="herbal-caption block mb-2" style="font-size: 0.7rem;">默契指数</span>
              <div class="sugar-bar"><div class="sugar-bar-fill" style="width: ${r.harmony}%; background: linear-gradient(90deg, #87a087, #a8c4a8);"></div></div>
              <span class="block text-right mt-1" style="font-size: 0.65rem;">${r.harmony}%</span>
            </div>
          </div>
          <div class="p-4 rounded-lg text-center mb-4" style="background-color: rgba(201,168,76,0.08); border: 1px solid rgba(201,168,76,0.15);">
            <p class="herbal-caption" style="font-size: 0.7rem; color: #8b7355;">星宿关系</p>
            <p class="herbal-display text-xl mt-1" style="color: #c9a84c;">${r.starRelation.name}</p>
            <p class="herbal-body text-sm mt-1" style="color: #4a4538;">${r.starRelation.desc}</p>
          </div>
          <p class="herbal-body text-sm" style="color: #4a4538; font-family: var(--herbal-font-serif); line-height: 1.9;">
            ${reading.personA.name}的${reading.personA.sunSign}与${reading.personB.name}的${reading.personB.sunSign}之间，
            存在着一种${r.starRelation.name}的关系能量。建议你们多关注彼此的情感需求，在理解与包容中共同成长。
          </p>
        </div>
      </section>
    `;
  },

  // ===== ARCHIVE / PROFILE PAGE (我的) =====
  initArchive() {
    const pageEl = document.getElementById('page-archive');
    if (!pageEl) return;

    const historyHTML = this.history.slice(0, 5).map(h => {
      const date = new Date(h.timestamp);
      const typeLabel = h.type === 'tarot' ? '塔罗' : h.type === 'lenormand' ? '雷诺曼' : h.type === 'astrodice' ? '星骰' : 'CP测算';
      const iconEmoji = h.type === 'tarot' ? '🌙' : h.type === 'lenormand' ? '🌿' : h.type === 'astrodice' ? '⭐' : '💕';
      const summary = h.type === 'tarot' ? (h.cards ? h.cards.map(c => c.name).join(' · ') : '')
        : h.type === 'lenormand' ? (h.cards ? h.cards.map(c => c.name).join(' · ') : '')
        : h.type === 'astrodice' ? `${h.result?.planet?.name} ${h.result?.sign?.name} ${h.result?.house?.number}宫`
        : h.type === 'cp' ? `${h.personA?.name || '?'} x ${h.personB?.name || '?'}` : '';

      return `
        <div class="history-list-item" data-history-id="${h.id}">
          <div class="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
               style="background: rgba(201,168,76,0.08); border: 1px solid rgba(201,168,76,0.15);">
            <span style="font-size: 0.85rem;">${iconEmoji}</span>
          </div>
          <div class="flex-1 min-w-0">
            <span class="herbal-heading text-sm" style="color: var(--herbal-card-foreground);">${summary || typeLabel + ' 解读'}</span>
            <div class="flex items-center gap-1.5 mt-0.5">
              <span class="herbal-caption" style="font-size: 0.6rem; color: var(--herbal-accent-gold);">${typeLabel}</span>
              <span class="herbal-body text-xs" style="color: var(--herbal-muted-foreground);">${formatDate(date)}</span>
            </div>
          </div>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"
               style="color: var(--herbal-muted-foreground); opacity: 0.4;"><polyline points="9 18 15 12 9 6"/></svg>
        </div>
      `;
    }).join('');

    pageEl.innerHTML = `
      <main class="pb-24">

        <!-- Profile Header -->
        <header class="px-5 pt-12 pb-4" style="background: linear-gradient(180deg, var(--herbal-background) 60%, transparent 100%);">
          <div class="profile-header-card">
            <div class="person-avatar rose-grad" style="width: 3.5rem; height: 3.5rem; font-size: 1.25rem; border: 2px solid rgba(196,139,122,0.3);">
              ${this.userProfile?.name?.[0] || '?'}
            </div>
            <div class="flex-1 min-w-0">
              <h1 class="herbal-display text-xl" style="color: var(--herbal-foreground);">${this.userProfile?.name || '小草巫师'}</h1>
              <span class="inline-block mt-1 px-2.5 py-0.5 rounded-full text-xs"
                    style="background: rgba(196,139,122,0.15); color: var(--herbal-accent-rose); border: 1px solid rgba(196,139,122,0.25);">灵性探索者</span>
            </div>
          </div>
        </header>

        <!-- Section 1: My Archive (Rose accent) -->
        <section class="px-4 mt-2 mb-4">
          <div class="section-accent-header mb-2 px-1">
            <div class="section-accent-bar rose"></div>
            <h2 class="herbal-heading text-sm" style="color: var(--herbal-accent-rose);">我的档案库</h2>
          </div>
          <div class="herbal-specimen-card overflow-hidden">
            <div class="profile-list-item">
              <div class="profile-accent-dot rose"></div>
              <span class="herbal-heading text-sm flex-1" style="color: var(--herbal-card-foreground);">${this.userProfile?.name || '我自己'}</span>
              <span class="herbal-body text-xs" style="color: var(--herbal-muted-foreground);">${this.userProfile?.birthday || ''} · ${this.userProfile?.sunSign || ''}</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"
                   style="color: var(--herbal-muted-foreground); opacity: 0.4;"><polyline points="9 18 15 12 9 6"/></svg>
            </div>
          </div>
        </section>

        <!-- Section 2: Reading History (Sage/Green accent) -->
        <section class="px-4 mb-4">
          <div class="section-accent-header mb-2 px-1">
            <div class="section-accent-bar sage"></div>
            <h2 class="herbal-heading text-sm" style="color: var(--herbal-sage);">测算历史</h2>
            <span class="herbal-caption" style="font-size: 0.6rem; color: var(--herbal-muted-foreground); margin-left: auto;">${this.history.length}条记录</span>
          </div>
          <div class="herbal-specimen-card overflow-hidden">
            ${historyHTML || '<div class="p-5 text-center herbal-caption" style="color: var(--herbal-muted-foreground);">✨ 暂无测算记录<br/><span style="font-size: 0.65rem;">开始你的第一次占卜吧</span></div>'}
          </div>
        </section>

        <!-- Section 3: Settings (Gold accent) -->
        <section class="px-4 mb-4">
          <div class="section-accent-header mb-2 px-1">
            <div class="section-accent-bar gold"></div>
            <h2 class="herbal-heading text-sm" style="color: var(--herbal-accent-gold);">设置</h2>
          </div>
          <div class="herbal-specimen-card overflow-hidden">
            <button id="theme-toggle" class="profile-list-item w-full text-left"
                    style="background: transparent; border: none; color: var(--herbal-card-foreground); cursor: pointer;">
              <div class="profile-accent-dot gold"></div>
              <span class="herbal-body text-sm flex-1">主题切换</span>
              <span class="herbal-caption text-xs" id="theme-label" style="color: var(--herbal-muted-foreground);">${this.theme === 'dark' ? '深色模式' : '浅色模式'}</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"
                   style="color: var(--herbal-muted-foreground); opacity: 0.4; margin-left: 0.5rem;"><polyline points="9 18 15 12 9 6"/></svg>
            </button>
            <button class="profile-list-item w-full text-left"
                    style="background: transparent; border: none; color: var(--herbal-card-foreground); cursor: pointer;">
              <div class="profile-accent-dot gold"></div>
              <span class="herbal-body text-sm flex-1">清除缓存</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"
                   style="color: var(--herbal-muted-foreground); opacity: 0.4;"><polyline points="9 18 15 12 9 6"/></svg>
            </button>
          </div>
        </section>

        <!-- Section 4: Danger Zone -->
        <section class="px-4 mb-4">
          <div class="herbal-specimen-card overflow-hidden">
            <button id="btn-clear-history" class="profile-list-item w-full text-left"
                    style="background: transparent; border: none; color: var(--herbal-error); cursor: pointer;">
              <div class="profile-accent-dot rose"></div>
              <span class="herbal-body text-sm flex-1">清除历史记录</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"
                   style="color: var(--herbal-error); opacity: 0.5;"><polyline points="9 18 15 12 9 6"/></svg>
            </button>
          </div>
        </section>

        <div class="h-4"></div>
      </main>
    `;

    // Bind history clicks
    pageEl.querySelectorAll('[data-history-id]').forEach(el => {
      el.addEventListener('click', () => {
        const historyItem = this.history.find(h => h.id === el.dataset.historyId);
        if (historyItem) {
          this.navigate('result', historyItem);
        }
      });
    });

    // Clear history
    const clearBtn = pageEl.querySelector('#btn-clear-history');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        if (confirm('确定要清除所有历史记录吗？')) {
          this.history = [];
          this.saveState();
          this.initArchive();
          showToast('历史记录已清除');
        }
      });
    }

    // Theme toggle
    const themeBtn = pageEl.querySelector('#theme-toggle');
    if (themeBtn) {
      themeBtn.addEventListener('click', () => {
        this.theme = this.theme === 'dark' ? 'light' : 'dark';
        this.applyTheme();
        this.saveState();
        const label = pageEl.querySelector('#theme-label');
        if (label) label.textContent = this.theme === 'dark' ? '深色模式' : '浅色模式';
        this.initArchive();
      });
    }
  },
};

// Boot the app
document.addEventListener('DOMContentLoaded', () => {
  App.init();
});
