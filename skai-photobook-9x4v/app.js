/* SkAi Studio — Личный конструктор фотокниг (300 DPI PNG / ZIP / PDF) */
(function () {
  'use strict';

  const STORAGE_PROJECT_KEY = 'skai_photobook_project_v1';
  const STORAGE_CUSTOM_THEMES_KEY = 'skai_photobook_custom_themes_v1';

  const FONT_PAIRS = {
    magazine: { label: 'Журнальный', heading: '"Montserrat", sans-serif', body: '"Inter", sans-serif' },
    classic: { label: 'Классика с засечками', heading: '"Playfair Display", Georgia, serif', body: '"Cormorant Garamond", Georgia, serif' },
    minimal: { label: 'Современный минимализм', heading: '"Inter", sans-serif', body: '"Inter", sans-serif' },
    kids: { label: 'Детский округлый', heading: '"Nunito", sans-serif', body: '"Nunito", sans-serif' },
    handwritten: { label: 'Рукописный акцент', heading: '"Caveat", cursive', body: '"Montserrat", sans-serif' }
  };

  const FORMATS = {
    a4p: { name: 'A4 вертикальный', w: 210, h: 297 },
    a4l: { name: 'A4 альбомный', w: 297, h: 210 },
    sq20: { name: 'Квадрат 20x20', w: 200, h: 200 },
    usletter: { name: 'Карты 8.5x11"', w: 216, h: 279 }
  };

  const LAYOUTS = [
    { id: 'cover', name: 'Обложка', slots: 1, coverOnly: true },
    { id: '1-full', name: '1 крупное', slots: 1 },
    { id: '1-caption', name: '1 + текст', slots: 1 },
    { id: '2-vert', name: '2 верт.', slots: 2 },
    { id: '2-horiz', name: '2 гориз.', slots: 2 },
    { id: '3-grid', name: '3 фото', slots: 3 },
    { id: '4-grid', name: '4 фото', slots: 4 },
    { id: '6-grid', name: '6 коллаж', slots: 6 },
    { id: '2-note', name: '2 + заметка', slots: 2 },
    { id: 'photo-qr', name: 'Фото + QR', slots: 1 }
  ];

  const BUILTIN_THEMES = [
    {
      id: 'travel',
      name: 'Travel Book — Страны',
      desc: 'Журнальный стиль, штампы маршрута, песочные и графитовые акценты',
      coverBg: '#172030',
      pageBg: '#faf7f2',
      textColor: '#1f2937',
      accentColor: '#c87d32',
      frameColor: '#e7dfd1',
      fontPair: 'magazine',
      frameWidth: 4,
      frameRadius: 4,
      marginPreset: 'medium',
      captionStyle: 'below',
      decorStyle: 'travel',
      coverBgImg: null,
      pageBgImg: null,
      bgOverlayOpacity: 0.35,
      favoriteLayouts: ['1-full', '1-caption', '2-horiz', '3-grid', '4-grid', '2-note']
    },
    {
      id: 'maps',
      name: 'Карты стран (Travel Maps)',
      desc: 'Сетка координат, вектор маршрута «Откуда -> Куда», блок впечатлений',
      coverBg: '#0f2937',
      pageBg: '#f4f7f8',
      textColor: '#132a38',
      accentColor: '#0e8a8a',
      frameColor: '#cfe0e5',
      fontPair: 'magazine',
      frameWidth: 5,
      frameRadius: 6,
      marginPreset: 'medium',
      captionStyle: 'pill',
      decorStyle: 'maps',
      coverBgImg: null,
      pageBgImg: null,
      bgOverlayOpacity: 0.35,
      favoriteLayouts: ['1-caption', '2-note', '3-grid', '2-vert', 'photo-qr']
    },
    {
      id: 'kids',
      name: 'Детская фотокнига',
      desc: 'Тёплая пастель, скруглённые рамки, звёздочки и облачка',
      coverBg: '#fdf2e9',
      pageBg: '#fffaf5',
      textColor: '#43342c',
      accentColor: '#e07a5f',
      frameColor: '#f3d5c0',
      fontPair: 'kids',
      frameWidth: 8,
      frameRadius: 20,
      marginPreset: 'medium',
      captionStyle: 'pill',
      decorStyle: 'kids',
      coverBgImg: null,
      pageBgImg: null,
      bgOverlayOpacity: 0.25,
      favoriteLayouts: ['1-caption', '2-horiz', '3-grid', '4-grid', '2-note']
    },
    {
      id: 'wedding',
      name: 'Свадебная (Wedding)',
      desc: 'Слоновая кость, тонкие золотые рамки, антиква Playfair & Cormorant',
      coverBg: '#f7f3eb',
      pageBg: '#fcfaf5',
      textColor: '#2d2620',
      accentColor: '#b5924c',
      frameColor: '#dfd3bc',
      fontPair: 'classic',
      frameWidth: 3,
      frameRadius: 0,
      marginPreset: 'wide',
      captionStyle: 'below',
      decorStyle: 'wedding',
      coverBgImg: null,
      pageBgImg: null,
      bgOverlayOpacity: 0.3,
      favoriteLayouts: ['1-full', '1-caption', '2-vert', '3-grid', '2-note']
    },
    {
      id: 'collage',
      name: 'Коллажи (Универсальная)',
      desc: 'Динамичные современные сетки на 2, 3, 4 и 6 фото с чёткой геометрией',
      coverBg: '#1e1b4b',
      pageBg: '#ffffff',
      textColor: '#111827',
      accentColor: '#4f46e5',
      frameColor: '#e5e7eb',
      fontPair: 'minimal',
      frameWidth: 4,
      frameRadius: 10,
      marginPreset: 'narrow',
      captionStyle: 'below',
      decorStyle: 'collage',
      coverBgImg: null,
      pageBgImg: null,
      bgOverlayOpacity: 0.35,
      favoriteLayouts: ['3-grid', '4-grid', '6-grid', '2-vert', '2-horiz']
    },
    {
      id: 'freeA4',
      name: 'Свободный лист A4',
      desc: 'Чистый минималистичный шаблон для любых идей и проектов',
      coverBg: '#27272a',
      pageBg: '#ffffff',
      textColor: '#18181b',
      accentColor: '#52525b',
      frameColor: '#e4e4e7',
      fontPair: 'minimal',
      frameWidth: 0,
      frameRadius: 0,
      marginPreset: 'medium',
      captionStyle: 'below',
      decorStyle: 'minimal',
      coverBgImg: null,
      pageBgImg: null,
      bgOverlayOpacity: 0.3,
      favoriteLayouts: ['1-full', '2-horiz', '2-vert', '3-grid', '4-grid']
    }
  ];

  // Runtime state
  let photos = [];
  let coverPhotoId = null;
  let customThemes = loadCustomThemes();
  const bgImageCache = new Map();

  let state = {
    binding: 'soft',
    format: 'a4p',
    showGuides: true,
    showPageNums: true,
    activeThemeId: 'travel',
    style: cloneObj(BUILTIN_THEMES[0]),
    pages: [
      createPage('cover', 'КАЗАХСТАН 2026', 'Путешествие · Август 2026', 'Костанай → Алматы · Лучшие моменты')
    ],
    currentPageIdx: 0,
    selectedSlotIdx: null,
    swapSourceSlotIdx: null
  };

  let lastSlotRects = [];
  let isDraggingSlot = false;
  let dragStart = null;

  function cloneObj(o) { return JSON.parse(JSON.stringify(o)); }
  function uid() { return 'id_' + Math.random().toString(36).slice(2, 10); }

  function createEmptySlot() {
    return {
      photoId: null,
      caption: '',
      zoom: 100,
      panX: 0,
      panY: 0,
      rotate: 0,
      bright: 100,
      contrast: 100,
      sat: 100,
      warm: 0
    };
  }

  function createPage(layoutId, title, subtitle, note) {
    const l = LAYOUTS.find(function (x) { return x.id === layoutId; }) || LAYOUTS[1];
    const slots = [];
    for (let i = 0; i < l.slots; i++) slots.push(createEmptySlot());
    return {
      id: uid(),
      layout: l.id,
      title: title || '',
      subtitle: subtitle || '',
      note: note || '',
      bgOverride: null,
      qrUrl: '',
      qrCaption: 'Наведи камеру — фото оживёт ✨',
      slots: slots
    };
  }

  function loadCustomThemes() {
    try {
      const raw = localStorage.getItem(STORAGE_CUSTOM_THEMES_KEY);
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr)) return arr;
      }
    } catch (e) {}
    return [];
  }

  function saveCustomThemes() {
    try {
      localStorage.setItem(STORAGE_CUSTOM_THEMES_KEY, JSON.stringify(customThemes));
    } catch (e) {
      showToast('Память браузера заполнена — попробуйте более лёгкую фоновую картинку.');
    }
  }

  function saveProjectState() {
    try {
      const light = {
        binding: state.binding,
        format: state.format,
        showGuides: state.showGuides,
        showPageNums: state.showPageNums,
        activeThemeId: state.activeThemeId,
        style: state.style,
        pages: state.pages.map(function (p) {
          return Object.assign({}, p, {
            slots: p.slots.map(function (s) { return Object.assign({}, s, { photoId: null }); })
          });
        })
      };
      localStorage.setItem(STORAGE_PROJECT_KEY, JSON.stringify(light));
    } catch (e) {}
  }

  function loadProjectState() {
    try {
      const raw = localStorage.getItem(STORAGE_PROJECT_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (saved && Array.isArray(saved.pages) && saved.pages.length > 0) {
        state.binding = saved.binding || 'soft';
        state.format = saved.format || 'a4p';
        state.showGuides = saved.showGuides !== false;
        state.showPageNums = saved.showPageNums !== false;
        state.activeThemeId = saved.activeThemeId || 'travel';
        if (saved.style) state.style = Object.assign(cloneObj(BUILTIN_THEMES[0]), saved.style);
        state.pages = saved.pages;
        state.currentPageIdx = 0;
      }
    } catch (e) {}
  }

  function showToast(msg) {
    const el = document.getElementById('toastEl');
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(showToast._t);
    showToast._t = setTimeout(function () { el.hidden = true; }, 2800);
  }

  function getPageDimensionsMm(pageIdx) {
    const fmt = FORMATS[state.format] || FORMATS.a4p;
    const isSpread = state.binding === 'hard' && pageIdx > 0;
    return {
      wMm: isSpread ? fmt.w * 2 : fmt.w,
      hMm: fmt.h,
      isSpread: isSpread
    };
  }

  function getBgImage(dataUrl) {
    if (!dataUrl) return Promise.resolve(null);
    if (bgImageCache.has(dataUrl)) {
      const cached = bgImageCache.get(dataUrl);
      if (cached.complete) return Promise.resolve(cached);
    }
    return new Promise(function (resolve) {
      const img = new Image();
      img.onload = function () { bgImageCache.set(dataUrl, img); resolve(img); };
      img.onerror = function () { resolve(null); };
      img.src = dataUrl;
    });
  }

  function compressImageFileToDataUrl(file, maxDim, quality) {
    maxDim = maxDim || 1400;
    quality = quality || 0.82;
    return new Promise(function (resolve, reject) {
      const reader = new FileReader();
      reader.onload = function () {
        const img = new Image();
        img.onload = function () {
          let w = img.naturalWidth;
          let h = img.naturalHeight;
          if (w > maxDim || h > maxDim) {
            const scale = maxDim / Math.max(w, h);
            w = Math.round(w * scale);
            h = Math.round(h * scale);
          }
          const c = document.createElement('canvas');
          c.width = w;
          c.height = h;
          const ctx = c.getContext('2d');
          ctx.drawImage(img, 0, 0, w, h);
          resolve(c.toDataURL('image/jpeg', quality));
        };
        img.onerror = reject;
        img.src = reader.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  function isColorDark(hex) {
    if (!hex || hex[0] !== '#' || hex.length < 7) return false;
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return (0.299 * r + 0.587 * g + 0.114 * b) < 140;
  }

  function roundRectPath(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
  }

  function drawQrOnCanvas(ctx, url, x, y, size, bgColor, fgColor) {
    if (!url || typeof window.qrcode !== 'function') return;
    try {
      const qr = window.qrcode(0, 'M');
      qr.addData(url);
      qr.make();
      const count = qr.getModuleCount();
      const pad = Math.round(size * 0.08);
      const cell = (size - pad * 2) / count;
      ctx.save();
      ctx.fillStyle = bgColor || '#ffffff';
      roundRectPath(ctx, x, y, size, size, Math.round(size * 0.06));
      ctx.fill();
      ctx.fillStyle = fgColor || '#111827';
      for (let r = 0; r < count; r++) {
        for (let c = 0; c < count; c++) {
          if (qr.isDark(r, c)) {
            ctx.fillRect(x + pad + c * cell, y + pad + r * cell, Math.ceil(cell), Math.ceil(cell));
          }
        }
      }
      ctx.restore();
    } catch (e) {}
  }

  function computeSlotRects(layout, W, H, margin, isSpread) {
    const gap = Math.round(Math.min(W, H) * 0.022);
    const headerH = layout === 'cover' ? Math.round(H * 0.22) : Math.round(H * 0.09);
    const footerH = layout === 'cover' ? Math.round(H * 0.14) : Math.round(H * 0.09);
    const ax = margin;
    const ay = margin + headerH;
    const aw = W - margin * 2;
    const ah = H - margin * 2 - headerH - footerH;
    const spineGap = isSpread ? Math.round(W * 0.036) : gap;

    switch (layout) {
      case 'cover':
        return [{ x: margin, y: Math.round(H * 0.24), w: W - margin * 2, h: Math.round(H * 0.58) }];
      case '1-full':
        return [{ x: margin, y: margin + Math.round(H * 0.05), w: aw, h: H - margin * 2 - Math.round(H * 0.12) }];
      case '1-caption':
        return [{ x: ax, y: ay, w: aw, h: Math.round(ah * 0.78) }];
      case '2-vert': {
        const w2 = (aw - spineGap) / 2;
        return [
          { x: ax, y: ay, w: w2, h: ah },
          { x: ax + w2 + spineGap, y: ay, w: w2, h: ah }
        ];
      }
      case '2-horiz': {
        const h2 = (ah - gap) / 2;
        return [
          { x: ax, y: ay, w: aw, h: h2 },
          { x: ax, y: ay + h2 + gap, w: aw, h: h2 }
        ];
      }
      case '3-grid': {
        const wLeft = (aw - spineGap) * 0.54;
        const wRight = aw - spineGap - wLeft;
        const hRight = (ah - gap) / 2;
        return [
          { x: ax, y: ay, w: wLeft, h: ah },
          { x: ax + wLeft + spineGap, y: ay, w: wRight, h: hRight },
          { x: ax + wLeft + spineGap, y: ay + hRight + gap, w: wRight, h: hRight }
        ];
      }
      case '4-grid': {
        const w2 = (aw - spineGap) / 2;
        const h2 = (ah - gap) / 2;
        return [
          { x: ax, y: ay, w: w2, h: h2 },
          { x: ax + w2 + spineGap, y: ay, w: w2, h: h2 },
          { x: ax, y: ay + h2 + gap, w: w2, h: h2 },
          { x: ax + w2 + spineGap, y: ay + h2 + gap, w: w2, h: h2 }
        ];
      }
      case '6-grid': {
        const cols = isSpread ? 3 : 2;
        const rows = isSpread ? 2 : 3;
        const cw = (aw - gap * (cols - 1)) / cols;
        const ch = (ah - gap * (rows - 1)) / rows;
        const rects = [];
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            rects.push({ x: ax + c * (cw + gap), y: ay + r * (ch + gap), w: cw, h: ch });
          }
        }
        return rects;
      }
      case '2-note': {
        const w2 = (aw - spineGap) / 2;
        const hTop = Math.round(ah * 0.68);
        return [
          { x: ax, y: ay, w: w2, h: hTop },
          { x: ax + w2 + spineGap, y: ay, w: w2, h: hTop }
        ];
      }
      case 'photo-qr': {
        const wMain = Math.round(aw * 0.66);
        return [{ x: ax, y: ay, w: wMain, h: ah }];
      }
      default:
        return [{ x: ax, y: ay, w: aw, h: ah }];
    }
  }

  function drawDecorations(ctx, decorStyle, W, H, style, isCover, margin) {
    ctx.save();
    ctx.strokeStyle = style.accentColor;
    ctx.fillStyle = style.accentColor;

    if (decorStyle === 'travel') {
      ctx.globalAlpha = 0.85;
      ctx.fillRect(margin, margin * 0.55, W - margin * 2, Math.max(2, Math.round(H * 0.0025)));
      if (isCover) {
        ctx.globalAlpha = 0.28;
        ctx.lineWidth = Math.max(2, Math.round(W * 0.002));
        ctx.beginPath();
        ctx.arc(W - margin * 1.6, margin * 1.5, margin * 0.65, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(W - margin * 1.6, margin * 1.5, margin * 0.5, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else if (decorStyle === 'maps') {
      ctx.globalAlpha = 0.12;
      ctx.lineWidth = Math.max(1, Math.round(W * 0.001));
      const step = Math.round(Math.min(W, H) * 0.08);
      for (let x = step; x < W; x += step) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
      }
      for (let y = step; y < H; y += step) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
      }
      ctx.globalAlpha = 0.55;
      ctx.setLineDash([Math.round(W * 0.008), Math.round(W * 0.006)]);
      ctx.lineWidth = Math.max(2, Math.round(W * 0.0022));
      ctx.beginPath();
      ctx.moveTo(margin, H - margin * 0.7);
      ctx.quadraticCurveTo(W * 0.5, H - margin * 1.35, W - margin, H - margin * 0.7);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath(); ctx.arc(margin, H - margin * 0.7, Math.max(4, W * 0.005), 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(W - margin, H - margin * 0.7, Math.max(4, W * 0.005), 0, Math.PI * 2); ctx.fill();
    } else if (decorStyle === 'kids') {
      ctx.globalAlpha = 0.35;
      const pts = [
        [margin * 0.65, margin * 0.7],
        [W - margin * 0.65, margin * 0.75],
        [margin * 0.7, H - margin * 0.65],
        [W - margin * 0.7, H - margin * 0.7]
      ];
      const r = Math.max(6, Math.round(W * 0.011));
      pts.forEach(function (pt) {
        const px = pt[0], py = pt[1];
        ctx.beginPath();
        for (let i = 0; i < 5; i++) {
          const a1 = (i * 72 - 90) * Math.PI / 180;
          const a2 = ((i * 72 + 36) - 90) * Math.PI / 180;
          if (i === 0) ctx.moveTo(px + r * Math.cos(a1), py + r * Math.sin(a1));
          else ctx.lineTo(px + r * Math.cos(a1), py + r * Math.sin(a1));
          ctx.lineTo(px + r * 0.45 * Math.cos(a2), py + r * 0.45 * Math.sin(a2));
        }
        ctx.closePath();
        ctx.fill();
      });
    } else if (decorStyle === 'wedding') {
      ctx.globalAlpha = 0.65;
      const inset = Math.round(margin * 0.48);
      ctx.lineWidth = Math.max(1.5, Math.round(W * 0.0014));
      ctx.strokeRect(inset, inset, W - inset * 2, H - inset * 2);
      const inset2 = inset + Math.max(4, Math.round(W * 0.005));
      ctx.globalAlpha = 0.35;
      ctx.strokeRect(inset2, inset2, W - inset2 * 2, H - inset2 * 2);
    } else if (decorStyle === 'collage') {
      ctx.globalAlpha = 0.85;
      ctx.fillRect(0, 0, W, Math.max(4, Math.round(H * 0.007)));
      ctx.fillRect(0, H - Math.max(4, Math.round(H * 0.007)), W, Math.max(4, Math.round(H * 0.007)));
    }
    ctx.restore();
  }

  function wrapTextLines(ctx, text, maxWidth) {
    if (!text) return [];
    const words = String(text).split(/\s+/);
    const lines = [];
    let current = '';
    for (let i = 0; i < words.length; i++) {
      const w = words[i];
      const test = current ? current + ' ' + w : w;
      if (ctx.measureText(test).width > maxWidth && current) {
        lines.push(current);
        current = w;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);
    return lines;
  }

  async function renderPageToCanvas(canvas, page, pageIdx, style, options) {
    options = options || {};
    const dims = getPageDimensionsMm(pageIdx);
    const wMm = dims.wMm, hMm = dims.hMm, isSpread = dims.isSpread;
    const dpi = options.dpi || 96;
    const isPreview = !!options.isPreview;
    const showGuides = isPreview && state.showGuides;

    let W, H;
    if (isPreview) {
      const scale = 960 / Math.max(wMm, hMm);
      W = Math.round(wMm * scale);
      H = Math.round(hMm * scale);
    } else {
      W = Math.round((wMm / 25.4) * dpi);
      H = Math.round((hMm / 25.4) * dpi);
    }

    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    const isCover = page.layout === 'cover';
    const pxPerMm = W / wMm;

    const marginFactor = style.marginPreset === 'narrow' ? 0.045 : style.marginPreset === 'wide' ? 0.095 : 0.068;
    const margin = Math.round(Math.min(W, H) * marginFactor);

    // 1. Background fill
    const bgHex = page.bgOverride || (isCover ? style.coverBg : style.pageBg);
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, W, H);

    // 2. Optional custom background image + overlay
    const bgImgData = isCover ? style.coverBgImg : style.pageBgImg;
    if (bgImgData) {
      const bgImg = await getBgImage(bgImgData);
      if (bgImg) {
        const ir = bgImg.naturalWidth / bgImg.naturalHeight;
        const cr = W / H;
        let dw, dh, dx, dy;
        if (ir > cr) { dh = H; dw = H * ir; dx = (W - dw) / 2; dy = 0; }
        else { dw = W; dh = W / ir; dx = 0; dy = (H - dh) / 2; }
        ctx.drawImage(bgImg, dx, dy, dw, dh);
        const op = Number(style.bgOverlayOpacity !== undefined ? style.bgOverlayOpacity : 0.35);
        if (op > 0) {
          ctx.save();
          ctx.globalAlpha = op;
          ctx.fillStyle = bgHex;
          ctx.fillRect(0, 0, W, H);
          ctx.restore();
        }
      }
    }

    // 3. Thematic decorations
    drawDecorations(ctx, style.decorStyle || 'minimal', W, H, style, isCover, margin);

    const fontPair = FONT_PAIRS[style.fontPair] || FONT_PAIRS.magazine;
    const autoTextColor = isCover && isColorDark(bgHex) ? '#ffffff' : style.textColor;

    // 4. Header texts
    ctx.save();
    ctx.fillStyle = autoTextColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (isCover) {
      const titleSize = Math.round(Math.min(W, H) * 0.068);
      ctx.font = '800 ' + titleSize + 'px ' + fontPair.heading;
      ctx.fillText(page.title || 'МОЯ ФОТОКНИГА', W / 2, Math.round(H * 0.11), W - margin * 2);

      const subSize = Math.round(Math.min(W, H) * 0.026);
      ctx.fillStyle = style.accentColor;
      ctx.font = '600 ' + subSize + 'px ' + fontPair.body;
      ctx.fillText(page.subtitle || 'Памятные моменты', W / 2, Math.round(H * 0.175), W - margin * 2);
    } else if (page.title || page.subtitle) {
      const titleSize = Math.round(Math.min(W, H) * 0.032);
      ctx.font = '700 ' + titleSize + 'px ' + fontPair.heading;
      ctx.fillText(page.title || '', W / 2, margin + Math.round(H * 0.025), W - margin * 2);
      if (page.subtitle) {
        const subSize = Math.round(Math.min(W, H) * 0.018);
        ctx.fillStyle = style.accentColor;
        ctx.font = '600 ' + subSize + 'px ' + fontPair.body;
        ctx.fillText(page.subtitle, W / 2, margin + Math.round(H * 0.058), W - margin * 2);
      }
    }
    ctx.restore();

    // 5. Photo Slots
    const rects = computeSlotRects(page.layout, W, H, margin, isSpread);
    const frameW = Math.round((Number(style.frameWidth) || 0) * (W / 800));
    const frameR = Math.round((Number(style.frameRadius) || 0) * (W / 800));

    if (isPreview) lastSlotRects = rects;

    for (let i = 0; i < rects.length; i++) {
      const r = rects[i];
      const slot = page.slots[i] || createEmptySlot();
      const photo = photos.find(function (p) { return p.id === slot.photoId; });

      ctx.save();
      roundRectPath(ctx, r.x, r.y, r.w, r.h, frameR);
      ctx.fillStyle = '#e5e7eb';
      ctx.fill();

      if (photo && photo.img) {
        ctx.save();
        roundRectPath(ctx, r.x, r.y, r.w, r.h, frameR);
        ctx.clip();

        const b = slot.bright !== undefined ? slot.bright : 100;
        const c = slot.contrast !== undefined ? slot.contrast : 100;
        const s = slot.sat !== undefined ? slot.sat : 100;
        const wrm = slot.warm !== undefined ? slot.warm : 0;
        ctx.filter = 'brightness(' + b + '%) contrast(' + c + '%) saturate(' + s + '%) sepia(' + wrm + '%)';

        const rot = ((slot.rotate || 0) % 360 + 360) % 360;
        const swapWH = rot === 90 || rot === 270;
        const iw = swapWH ? photo.img.naturalHeight : photo.img.naturalWidth;
        const ih = swapWH ? photo.img.naturalWidth : photo.img.naturalHeight;

        const baseScale = Math.max(r.w / iw, r.h / ih);
        const zoom = (slot.zoom || 100) / 100;
        const drawW = photo.img.naturalWidth * baseScale * zoom;
        const drawH = photo.img.naturalHeight * baseScale * zoom;

        const cx = r.x + r.w / 2 + ((slot.panX || 0) / 100) * r.w;
        const cy = r.y + r.h / 2 + ((slot.panY || 0) / 100) * r.h;

        ctx.translate(cx, cy);
        ctx.rotate(rot * Math.PI / 180);
        ctx.drawImage(photo.img, -drawW / 2, -drawH / 2, drawW, drawH);
        ctx.restore();
      } else {
        ctx.save();
        roundRectPath(ctx, r.x, r.y, r.w, r.h, frameR);
        ctx.fillStyle = isColorDark(bgHex) ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.05)';
        ctx.fill();
        ctx.fillStyle = isColorDark(bgHex) ? 'rgba(255,255,255,0.55)' : '#64748b';
        ctx.font = '600 ' + Math.max(12, Math.round(W * 0.017)) + 'px ' + fontPair.body;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('Слот #' + (i + 1) + ' — кликните для фото', r.x + r.w / 2, r.y + r.h / 2, r.w - 16);
        ctx.restore();
      }

      if (frameW > 0) {
        ctx.strokeStyle = style.frameColor || '#e2d9c8';
        ctx.lineWidth = frameW;
        roundRectPath(ctx, r.x, r.y, r.w, r.h, frameR);
        ctx.stroke();
      }

      if (slot.caption && style.captionStyle !== 'none') {
        const capSize = Math.max(10, Math.round(Math.min(W, H) * 0.017));
        ctx.font = '500 ' + capSize + 'px ' + fontPair.body;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        if (style.captionStyle === 'pill') {
          const tw = Math.min(r.w - 16, ctx.measureText(slot.caption).width + capSize * 1.4);
          const ph = capSize * 1.7;
          ctx.fillStyle = 'rgba(255,255,255,0.88)';
          roundRectPath(ctx, r.x + (r.w - tw) / 2, r.y + r.h - ph - capSize * 0.5, tw, ph, ph / 2);
          ctx.fill();
          ctx.fillStyle = '#1f2937';
          ctx.fillText(slot.caption, r.x + r.w / 2, r.y + r.h - ph / 2 - capSize * 0.5, tw - 12);
        } else {
          ctx.fillStyle = autoTextColor;
          ctx.fillText(slot.caption, r.x + r.w / 2, r.y + r.h + capSize * 1.05, r.w);
        }
      }

      if (isPreview && state.selectedSlotIdx === i) {
        ctx.strokeStyle = '#2563eb';
        ctx.lineWidth = 3;
        ctx.setLineDash([8, 4]);
        ctx.strokeRect(r.x - 2, r.y - 2, r.w + 4, r.h + 4);
        ctx.setLineDash([]);
      }
      ctx.restore();
    }

    // 6. Note / Footer text
    if (page.note) {
      ctx.save();
      ctx.fillStyle = autoTextColor;
      const noteSize = Math.round(Math.min(W, H) * (isCover ? 0.022 : 0.02));
      ctx.font = '500 ' + noteSize + 'px ' + fontPair.body;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const noteY = isCover
        ? Math.round(H * 0.89)
        : (page.layout === '2-note' || page.layout === '1-caption')
          ? Math.round(H - margin - H * 0.12)
          : Math.round(H - margin - H * 0.035);
      const lines = wrapTextLines(ctx, page.note, W - margin * 2.4).slice(0, 3);
      lines.forEach(function (ln, idx) {
        ctx.fillText(ln, W / 2, noteY + idx * (noteSize * 1.45));
      });
      ctx.restore();
    }

    // 7. QR Code
    if (page.qrUrl) {
      const qrSize = page.layout === 'photo-qr'
        ? Math.round(Math.min(W * 0.22, H * 0.28))
        : Math.round(Math.min(W, H) * 0.15);
      const qrX = page.layout === 'photo-qr'
        ? Math.round(W - margin - (W - margin * 2) * 0.30 / 2 - qrSize / 2)
        : Math.round(W - margin - qrSize - W * 0.01);
      const qrY = page.layout === 'photo-qr'
        ? Math.round(H / 2 - qrSize / 2 - qrSize * 0.1)
        : Math.round(H - margin - qrSize - H * 0.04);

      drawQrOnCanvas(ctx, page.qrUrl, qrX, qrY, qrSize, '#ffffff', '#111827');

      if (page.qrCaption) {
        ctx.save();
        ctx.fillStyle = autoTextColor;
        const qFont = Math.max(10, Math.round(Math.min(W, H) * 0.016));
        ctx.font = '600 ' + qFont + 'px ' + fontPair.body;
        ctx.textAlign = 'center';
        const qLines = wrapTextLines(ctx, page.qrCaption, qrSize * 1.35).slice(0, 2);
        qLines.forEach(function (ln, idx) {
          ctx.fillText(ln, qrX + qrSize / 2, qrY + qrSize + qFont * (1.2 + idx * 1.3));
        });
        ctx.restore();
      }
    }

    // 8. Page Numbers
    if (state.showPageNums && !isCover) {
      ctx.save();
      ctx.fillStyle = style.accentColor;
      const numFont = Math.max(10, Math.round(Math.min(W, H) * 0.016));
      ctx.font = '600 ' + numFont + 'px ' + fontPair.body;
      ctx.textAlign = 'center';
      if (isSpread) {
        ctx.fillText(String(pageIdx * 2 - 1), W * 0.25, H - margin * 0.42);
        ctx.fillText(String(pageIdx * 2), W * 0.75, H - margin * 0.42);
      } else {
        ctx.fillText(String(pageIdx), W / 2, H - margin * 0.42);
      }
      ctx.restore();
    }

    // 9. Print Guides (PREVIEW ONLY)
    if (showGuides) {
      ctx.save();
      const bleedPx = 3 * pxPerMm;
      const safePx = 8 * pxPerMm;

      ctx.strokeStyle = 'rgba(220, 38, 38, 0.7)';
      ctx.lineWidth = 1.2;
      ctx.setLineDash([6, 4]);
      ctx.strokeRect(bleedPx, bleedPx, W - bleedPx * 2, H - bleedPx * 2);

      ctx.strokeStyle = 'rgba(37, 99, 235, 0.35)';
      ctx.setLineDash([3, 5]);
      ctx.strokeRect(safePx, safePx, W - safePx * 2, H - safePx * 2);

      if (isSpread) {
        const spineHalf = 12 * pxPerMm;
        ctx.fillStyle = 'rgba(245, 158, 11, 0.14)';
        ctx.fillRect(W / 2 - spineHalf, 0, spineHalf * 2, H);
        ctx.strokeStyle = 'rgba(180, 83, 9, 0.85)';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([8, 5]);
        ctx.beginPath();
        ctx.moveTo(W / 2, 0);
        ctx.lineTo(W / 2, H);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  function renderPreview() {
    const canvas = document.getElementById('previewCanvas');
    const page = state.pages[state.currentPageIdx];
    if (!page) return;
    renderPageToCanvas(canvas, page, state.currentPageIdx, state.style, { isPreview: true });

    const dims = getPageDimensionsMm(state.currentPageIdx);
    const pxW = Math.round((dims.wMm / 25.4) * 300);
    const pxH = Math.round((dims.hMm / 25.4) * 300);
    const label = page.layout === 'cover'
      ? 'Обложка'
      : dims.isSpread ? ('Разворот ' + state.currentPageIdx) : ('Страница ' + state.currentPageIdx);
    document.getElementById('pageIndicator').textContent = label + ' (' + (state.currentPageIdx + 1) + ' / ' + state.pages.length + ')';
    document.getElementById('dimensionsInfo').textContent = dims.wMm + '×' + dims.hMm + ' мм · ' + pxW + '×' + pxH + ' px (300 DPI)';
  }

  function renderFilmstrip() {
    const list = document.getElementById('filmstripList');
    list.innerHTML = '';
    state.pages.forEach(function (p, idx) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'page-pill' + (idx === state.currentPageIdx ? ' active' : '');
      const isSpread = state.binding === 'hard' && idx > 0;
      const title = p.layout === 'cover' ? 'Обложка' : (isSpread ? ('Разв. ' + idx) : ('Стр. ' + idx));
      const filled = p.slots.filter(function (s) { return !!s.photoId; }).length;
      btn.innerHTML = title + '<small>' + filled + '/' + p.slots.length + ' фото</small>';
      btn.addEventListener('click', function () {
        state.currentPageIdx = idx;
        state.selectedSlotIdx = null;
        state.swapSourceSlotIdx = null;
        syncAllUI();
      });
      list.appendChild(btn);
    });
  }

  function renderPhotoLibrary() {
    document.getElementById('photoCountBadge').textContent = String(photos.length);
    const grid = document.getElementById('photoLibraryGrid');
    grid.innerHTML = '';
    photos.forEach(function (ph) {
      const div = document.createElement('div');
      div.className = 'photo-thumb' + (ph.id === coverPhotoId ? ' is-cover' : '');
      const starCls = ph.id === coverPhotoId ? 'thumb-btn star active' : 'thumb-btn star';
      div.innerHTML =
        '<img src="' + ph.url + '" alt="">' +
        '<div class="thumb-actions">' +
          '<button type="button" class="' + starCls + '" title="На обложку">★</button>' +
          '<button type="button" class="thumb-btn del" title="Удалить">×</button>' +
        '</div>';
      div.querySelector('img').addEventListener('click', function () { assignPhotoToSelectedOrFirstSlot(ph.id); });
      div.querySelector('.star').addEventListener('click', function (e) {
        e.stopPropagation();
        coverPhotoId = ph.id;
        if (state.pages[0] && state.pages[0].slots[0]) {
          state.pages[0].slots[0].photoId = ph.id;
        }
        renderPhotoLibrary();
        renderPreview();
        renderFilmstrip();
        showToast('Фото назначено на обложку');
      });
      div.querySelector('.del').addEventListener('click', function (e) {
        e.stopPropagation();
        photos = photos.filter(function (x) { return x.id !== ph.id; });
        if (coverPhotoId === ph.id) coverPhotoId = photos[0] ? photos[0].id : null;
        state.pages.forEach(function (p) {
          p.slots.forEach(function (s) { if (s.photoId === ph.id) s.photoId = null; });
        });
        renderPhotoLibrary();
        renderPreview();
        renderFilmstrip();
      });
      grid.appendChild(div);
    });
  }

  function assignPhotoToSelectedOrFirstSlot(photoId) {
    const page = state.pages[state.currentPageIdx];
    if (!page) return;
    let idx = state.selectedSlotIdx;
    if (idx === null || idx >= page.slots.length) {
      idx = page.slots.findIndex(function (s) { return !s.photoId; });
      if (idx === -1) idx = 0;
    }
    page.slots[idx].photoId = photoId;
    state.selectedSlotIdx = idx;
    syncInspectorUI();
    renderPreview();
    renderFilmstrip();
  }

  function escapeHtml(str) {
    return String(str || '').replace(/[&<>"']/g, function (m) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m];
    });
  }

  function renderThemeLists() {
    const builtinEl = document.getElementById('builtinThemeList');
    const customEl = document.getElementById('customThemeList');
    builtinEl.innerHTML = '';
    customEl.innerHTML = '';

    BUILTIN_THEMES.forEach(function (t) { builtinEl.appendChild(buildThemeCard(t, false)); });

    if (customThemes.length === 0) {
      customEl.innerHTML = '<div class="muted-text" style="font-size:12px;padding:6px 0;">Пока нет сохранённых шаблонов. Нажмите «+ Создать» или откройте вкладку «✨ Свой стиль».</div>';
    } else {
      customThemes.forEach(function (t) { customEl.appendChild(buildThemeCard(t, true)); });
    }
  }

  function buildThemeCard(theme, isCustom) {
    const card = document.createElement('div');
    card.className = 'theme-card' + (state.activeThemeId === theme.id ? ' active' : '');
    const fpLabel = FONT_PAIRS[theme.fontPair] ? FONT_PAIRS[theme.fontPair].label : theme.fontPair;
    const subText = theme.desc || ('Шрифт: ' + fpLabel);
    let actionsHtml = '';
    if (isCustom) {
      actionsHtml =
        '<div class="theme-card-actions">' +
          '<button type="button" class="btn btn-xs btn-outline edit-custom">✏️ Изменить</button>' +
          '<button type="button" class="btn btn-xs btn-ghost-danger del-custom">Удалить</button>' +
        '</div>';
    }
    card.innerHTML =
      '<div class="theme-card-top">' +
        '<div class="theme-card-title">' + escapeHtml(theme.name) + '</div>' +
        '<div class="theme-swatches">' +
          '<span class="swatch" style="background:' + theme.coverBg + '"></span>' +
          '<span class="swatch" style="background:' + theme.pageBg + '"></span>' +
          '<span class="swatch" style="background:' + theme.accentColor + '"></span>' +
        '</div>' +
      '</div>' +
      '<div class="theme-card-sub">' + escapeHtml(subText) + '</div>' +
      actionsHtml;

    card.addEventListener('click', function () {
      applyTheme(theme);
      showToast('Применён шаблон: ' + theme.name);
    });
    if (isCustom) {
      card.querySelector('.edit-custom').addEventListener('click', function (e) {
        e.stopPropagation();
        applyTheme(theme);
        document.getElementById('customNameInput').value = theme.name;
        switchLeftSubtab('custom');
      });
      card.querySelector('.del-custom').addEventListener('click', function (e) {
        e.stopPropagation();
        customThemes = customThemes.filter(function (x) { return x.id !== theme.id; });
        saveCustomThemes();
        if (state.activeThemeId === theme.id) applyTheme(BUILTIN_THEMES[0]);
        else renderThemeLists();
        showToast('Шаблон удалён');
      });
    }
    return card;
  }

  function applyTheme(theme) {
    state.activeThemeId = theme.id;
    state.style = cloneObj(theme);
    syncCustomStyleInputs();
    renderThemeLists();
    renderPreview();
    saveProjectState();
  }

  function syncCustomStyleInputs() {
    const s = state.style;
    document.getElementById('custCoverBg').value = s.coverBg || '#1e293b';
    document.getElementById('custPageBg').value = s.pageBg || '#faf8f5';
    document.getElementById('custTextColor').value = s.textColor || '#1f2937';
    document.getElementById('custAccentColor').value = s.accentColor || '#c28e3a';
    document.getElementById('custFrameColor').value = s.frameColor || '#e2d9c8';
    document.getElementById('custFontPair').value = s.fontPair || 'magazine';
    document.getElementById('custDecorStyle').value = s.decorStyle || 'minimal';
    const fw = s.frameWidth !== undefined ? s.frameWidth : 4;
    const fr = s.frameRadius !== undefined ? s.frameRadius : 6;
    document.getElementById('custFrameWidth').value = fw;
    document.getElementById('custFrameWidthVal').textContent = String(fw);
    document.getElementById('custFrameRadius').value = fr;
    document.getElementById('custFrameRadiusVal').textContent = String(fr);
    document.getElementById('custMarginPreset').value = s.marginPreset || 'medium';
    document.getElementById('custCaptionStyle').value = s.captionStyle || 'below';
    const opPct = Math.round((s.bgOverlayOpacity !== undefined ? s.bgOverlayOpacity : 0.35) * 100);
    document.getElementById('custOverlayOpacity').value = opPct;
    document.getElementById('custOverlayVal').textContent = String(opPct);

    const favBox = document.getElementById('custFavoriteLayouts');
    const favs = Array.isArray(s.favoriteLayouts) ? s.favoriteLayouts : ['1-full', '2-horiz', '3-grid', '4-grid'];
    favBox.innerHTML = '';
    LAYOUTS.filter(function (l) { return !l.coverOnly; }).forEach(function (l) {
      const lbl = document.createElement('label');
      lbl.className = 'layout-check-item';
      const checked = favs.indexOf(l.id) !== -1 ? 'checked' : '';
      lbl.innerHTML = '<input type="checkbox" value="' + l.id + '" ' + checked + '> <span>' + l.name + '</span>';
      lbl.querySelector('input').addEventListener('change', function () {
        const chosen = Array.from(favBox.querySelectorAll('input:checked')).map(function (i) { return i.value; });
        state.style.favoriteLayouts = chosen.length ? chosen : ['1-full', '2-horiz', '3-grid'];
        saveProjectState();
      });
      favBox.appendChild(lbl);
    });
  }

  function syncInspectorUI() {
    const page = state.pages[state.currentPageIdx];
    if (!page) return;

    const lp = document.getElementById('pageLayoutPicker');
    lp.innerHTML = '';
    LAYOUTS.forEach(function (l) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'layout-opt' + (page.layout === l.id ? ' active' : '');
      btn.textContent = l.name;
      btn.addEventListener('click', function () {
        const oldSlots = page.slots;
        page.layout = l.id;
        const newSlots = [];
        for (let i = 0; i < l.slots; i++) {
          newSlots.push(oldSlots[i] ? oldSlots[i] : createEmptySlot());
        }
        page.slots = newSlots;
        state.selectedSlotIdx = null;
        syncInspectorUI();
        renderPreview();
        renderFilmstrip();
        saveProjectState();
      });
      lp.appendChild(btn);
    });

    document.getElementById('pageTitleInput').value = page.title || '';
    document.getElementById('pageSubtitleInput').value = page.subtitle || '';
    document.getElementById('pageNoteInput').value = page.note || '';
    document.getElementById('pageBgOverrideInput').value = page.bgOverride || (page.layout === 'cover' ? state.style.coverBg : state.style.pageBg);
    document.getElementById('quickQrUrl').value = page.qrUrl || '';
    document.getElementById('quickQrCaption').value = page.qrCaption || 'Наведи камеру — фото оживёт ✨';
    document.getElementById('pageQrStatus').textContent = page.qrUrl ? ('✅ QR активен: ' + page.qrUrl.slice(0, 36)) : 'QR-код не добавлен';

    const noSlot = document.getElementById('noSlotSelected');
    const slotBox = document.getElementById('slotControls');
    if (state.selectedSlotIdx === null || !page.slots[state.selectedSlotIdx]) {
      noSlot.style.display = 'block';
      slotBox.style.display = 'none';
    } else {
      noSlot.style.display = 'none';
      slotBox.style.display = 'block';
      const s = page.slots[state.selectedSlotIdx];
      document.getElementById('selectedSlotNum').textContent = String(state.selectedSlotIdx + 1);
      document.getElementById('slotCaptionInput').value = s.caption || '';
      const setR = function (id, valId, v) {
        document.getElementById(id).value = v;
        document.getElementById(valId).textContent = String(v);
      };
      setR('slotZoom', 'slotZoomVal', s.zoom !== undefined ? s.zoom : 100);
      setR('slotPanX', 'slotPanXVal', s.panX !== undefined ? s.panX : 0);
      setR('slotPanY', 'slotPanYVal', s.panY !== undefined ? s.panY : 0);
      setR('fBright', 'fBrightVal', s.bright !== undefined ? s.bright : 100);
      setR('fContrast', 'fContrastVal', s.contrast !== undefined ? s.contrast : 100);
      setR('fSat', 'fSatVal', s.sat !== undefined ? s.sat : 100);
      setR('fWarm', 'fWarmVal', s.warm !== undefined ? s.warm : 0);
    }
  }

  function syncAllUI() {
    document.getElementById('bindingSelect').value = state.binding;
    document.getElementById('formatSelect').value = state.format;
    document.getElementById('showGuidesToggle').checked = state.showGuides;
    document.getElementById('showPageNumsToggle').checked = state.showPageNums;
    renderThemeLists();
    syncCustomStyleInputs();
    syncInspectorUI();
    renderFilmstrip();
    renderPreview();
  }

  function switchLeftSubtab(name) {
    document.querySelectorAll('[data-lefttab]').forEach(function (b) { b.classList.toggle('active', b.dataset.lefttab === name); });
    document.querySelectorAll('#lefttab-photos, #lefttab-themes, #lefttab-custom').forEach(function (el) {
      el.classList.toggle('active', el.id === 'lefttab-' + name);
    });
  }

  function switchRightSubtab(name) {
    document.querySelectorAll('[data-righttab]').forEach(function (b) { b.classList.toggle('active', b.dataset.righttab === name); });
    document.querySelectorAll('#righttab-page, #righttab-slot').forEach(function (el) {
      el.classList.toggle('active', el.id === 'righttab-' + name);
    });
  }

  function addPhotoFiles(fileList) {
    const files = Array.from(fileList || []).filter(function (f) { return f.type.indexOf('image/') === 0; });
    if (!files.length) return;
    let loaded = 0;
    files.forEach(function (file) {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = function () {
        const id = uid();
        photos.push({ id: id, name: file.name, url: url, img: img, width: img.naturalWidth, height: img.naturalHeight });
        if (!coverPhotoId) coverPhotoId = id;
        loaded++;
        if (loaded === files.length) {
          renderPhotoLibrary();
          showToast('Загружено фото: ' + files.length + '. Нажмите «Автораскладка»!');
        }
      };
      img.src = url;
    });
  }

  function generateDemoPhotos() {
    const palettes = [
      ['#0f172a', '#0284c7', '#f59e0b', 'Алматы · Горы Заилийского Алатау'],
      ['#1e3a8a', '#38bdf8', '#fde047', 'Каспий · Закат у моря'],
      ['#064e3b', '#10b981', '#fef3c7', 'Боровое · Озеро и сосны'],
      ['#4c1d95', '#a855f7', '#fbcfe8', 'Астана · Вечерние огни'],
      ['#7c2d12', '#ea580c', '#fed7aa', 'Чарынский каньон'],
      ['#134e4a', '#14b8a6', '#ccfbf1', 'Костанай · Летняя прогулка'],
      ['#312e81', '#6366f1', '#e0e7ff', 'Семейный вечер'],
      ['#831843', '#ec4899', '#fce7f3', 'Тёплые воспоминания']
    ];
    let done = 0;
    palettes.forEach(function (item, idx) {
      const c = document.createElement('canvas');
      c.width = idx % 3 === 0 ? 1200 : 900;
      c.height = idx % 3 === 0 ? 800 : 1200;
      const ctx = c.getContext('2d');
      const g = ctx.createLinearGradient(0, 0, c.width, c.height);
      g.addColorStop(0, item[0]);
      g.addColorStop(0.6, item[1]);
      g.addColorStop(1, item[2]);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, c.width, c.height);

      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.beginPath();
      ctx.arc(c.width * 0.72, c.height * 0.28, Math.min(c.width, c.height) * 0.16, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(15,23,42,0.28)';
      ctx.beginPath();
      ctx.moveTo(0, c.height);
      ctx.lineTo(0, c.height * 0.68);
      ctx.quadraticCurveTo(c.width * 0.35, c.height * 0.45, c.width * 0.65, c.height * 0.64);
      ctx.quadraticCurveTo(c.width * 0.85, c.height * 0.74, c.width, c.height * 0.56);
      ctx.lineTo(c.width, c.height);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.font = '700 34px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(item[3], c.width / 2, c.height - 60);

      const url = c.toDataURL('image/jpeg', 0.9);
      const img = new Image();
      img.onload = function () {
        const id = uid();
        photos.push({ id: id, name: 'demo_' + (idx + 1) + '.jpg', url: url, img: img, width: c.width, height: c.height });
        if (!coverPhotoId) coverPhotoId = id;
        done++;
        if (done === palettes.length) {
          renderPhotoLibrary();
          runAutoLayout();
          showToast('Загружены 8 демо-фото и выполнена автораскладка!');
        }
      };
      img.src = url;
    });
  }

  function runAutoLayout() {
    if (!photos.length) {
      showToast('Сначала загрузите фото (или нажмите «Демо-фото»)');
      return;
    }
    const coverId = coverPhotoId || photos[0].id;
    const rest = photos.filter(function (p) { return p.id !== coverId; });
    const oldCover = state.pages[0] && state.pages[0].layout === 'cover'
      ? state.pages[0]
      : createPage('cover', 'МОЯ ФОТОКНИГА', '2026', '');

    const coverPage = createPage('cover', oldCover.title || 'МОЯ ФОТОКНИГА', oldCover.subtitle || '2026', oldCover.note || '');
    coverPage.slots[0].photoId = coverId;

    const favs = (state.style.favoriteLayouts && state.style.favoriteLayouts.length)
      ? state.style.favoriteLayouts
      : ['1-full', '2-horiz', '3-grid', '4-grid', '2-note'];

    const newPages = [coverPage];
    let cursor = 0;
    let cycle = 0;
    while (cursor < rest.length) {
      const remaining = rest.length - cursor;
      let layoutId = favs[cycle % favs.length];
      let meta = LAYOUTS.find(function (l) { return l.id === layoutId; }) || LAYOUTS[1];

      if (meta.slots > remaining) {
        if (remaining === 1) layoutId = '1-caption';
        else if (remaining === 2) layoutId = '2-vert';
        else if (remaining === 3) layoutId = '3-grid';
        else layoutId = '4-grid';
      }

      const p = createPage(layoutId, '', '', '');
      for (let i = 0; i < p.slots.length && cursor < rest.length; i++) {
        p.slots[i].photoId = rest[cursor].id;
        cursor++;
      }
      newPages.push(p);
      cycle++;
    }

    state.pages = newPages;
    state.currentPageIdx = 0;
    state.selectedSlotIdx = null;
    syncAllUI();
    saveProjectState();
    showToast('Готово! Автораскладка создала ' + newPages.length + ' стр. (' + photos.length + ' фото).');
  }

  function openExportModal() {
    const dims = getPageDimensionsMm(state.pages.length > 1 ? 1 : 0);
    const modeLabel = state.binding === 'hard' ? 'Твёрдый переплёт (обложка + развороты)' : 'Мягкий переплёт (по страницам)';
    document.getElementById('exportSummaryBox').innerHTML =
      '<strong>Режим:</strong> ' + modeLabel + '<br>' +
      '<strong>Формат:</strong> ' + FORMATS[state.format].name + ' (' + dims.wMm + '×' + dims.hMm + ' мм для внутр. страниц)<br>' +
      '<strong>Всего макетов:</strong> ' + state.pages.length + ' · <strong>Шаблон:</strong> ' + escapeHtml(state.style.name);
    document.getElementById('exportProgressWrap').hidden = true;
    document.getElementById('exportModal').hidden = false;
  }

  function setExportProgress(pct, text) {
    const wrap = document.getElementById('exportProgressWrap');
    wrap.hidden = false;
    document.getElementById('exportProgressFill').style.width = pct + '%';
    document.getElementById('exportProgressText').textContent = text;
  }

  function triggerDownload(blobOrUrl, filename) {
    const a = document.createElement('a');
    if (typeof blobOrUrl === 'string') {
      a.href = blobOrUrl;
    } else {
      a.href = URL.createObjectURL(blobOrUrl);
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 15000);
    }
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  async function exportCurrentPng() {
    const dpi = Number(document.getElementById('exportDpiSelect').value) || 300;
    setExportProgress(25, 'Рендер ' + dpi + ' DPI...');
    const off = document.createElement('canvas');
    const idx = state.currentPageIdx;
    const page = state.pages[idx];
    await renderPageToCanvas(off, page, idx, state.style, { dpi: dpi, isPreview: false });
    setExportProgress(85, 'Сохранение PNG...');
    const num = String(idx + 1).padStart(2, '0');
    const suffix = page.layout === 'cover' ? 'oblozhka' : (state.binding === 'hard' && idx > 0 ? 'razvorot' : 'stranitsa');
    off.toBlob(function (blob) {
      triggerDownload(blob, num + '_' + suffix + '_' + dpi + 'dpi.png');
      setExportProgress(100, 'Готово!');
      showToast('PNG сохранён!');
    }, 'image/png');
  }

  async function exportAllZip() {
    if (typeof window.JSZip !== 'function') {
      showToast('Библиотека JSZip не загрузилась. Проверьте интернет.');
      return;
    }
    const dpi = Number(document.getElementById('exportDpiSelect').value) || 300;
    const zip = new window.JSZip();
    const off = document.createElement('canvas');

    for (let i = 0; i < state.pages.length; i++) {
      const pct = Math.round(((i + 0.5) / state.pages.length) * 85);
      setExportProgress(pct, 'Рендер страницы ' + (i + 1) + ' из ' + state.pages.length + ' (' + dpi + ' DPI)...');
      await renderPageToCanvas(off, state.pages[i], i, state.style, { dpi: dpi, isPreview: false });
      const blob = await new Promise(function (res) { off.toBlob(res, 'image/png'); });
      const num = String(i + 1).padStart(2, '0');
      const suffix = state.pages[i].layout === 'cover' ? 'oblozhka' : (state.binding === 'hard' && i > 0 ? 'razvorot' : 'stranitsa');
      zip.file(num + '_' + suffix + '.png', blob);
    }

    setExportProgress(92, 'Упаковка ZIP-архива...');
    const zipBlob = await zip.generateAsync({ type: 'blob' });
    triggerDownload(zipBlob, 'SkAi_Photobook_' + dpi + 'dpi.zip');
    setExportProgress(100, 'ZIP готов!');
    showToast('ZIP со всеми страницами скачан!');
  }

  async function exportPdf() {
    if (!window.jspdf || !window.jspdf.jsPDF) {
      showToast('Библиотека jsPDF не загрузилась. Проверьте интернет.');
      return;
    }
    const dpi = Number(document.getElementById('exportDpiSelect').value) || 300;
    const jsPDF = window.jspdf.jsPDF;
    const off = document.createElement('canvas');
    let pdf = null;

    for (let i = 0; i < state.pages.length; i++) {
      const pct = Math.round(((i + 0.5) / state.pages.length) * 90);
      setExportProgress(pct, 'Сборка PDF: страница ' + (i + 1) + ' из ' + state.pages.length + '...');
      const dims = getPageDimensionsMm(i);
      const orient = dims.wMm >= dims.hMm ? 'l' : 'p';
      if (i === 0) {
        pdf = new jsPDF({ orientation: orient, unit: 'mm', format: [dims.wMm, dims.hMm], compress: true });
      } else {
        pdf.addPage([dims.wMm, dims.hMm], orient);
      }
      await renderPageToCanvas(off, state.pages[i], i, state.style, { dpi: dpi, isPreview: false });
      const imgData = off.toDataURL('image/jpeg', 0.94);
      pdf.addImage(imgData, 'JPEG', 0, 0, dims.wMm, dims.hMm, undefined, 'FAST');
    }

    setExportProgress(98, 'Сохранение PDF...');
    pdf.save('SkAi_Photobook_' + state.binding + '_' + dpi + 'dpi.pdf');
    setExportProgress(100, 'PDF готов!');
    showToast('Готовый PDF для типографии скачан!');
  }

  function updateStandaloneQr() {
    const canvas = document.getElementById('qrStandaloneCanvas');
    const ctx = canvas.getContext('2d');
    const url = document.getElementById('qrTabUrl').value.trim() || 'https://sn208824-maker.github.io/igry/';
    const cap = document.getElementById('qrTabCaption').value.trim();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    drawQrOnCanvas(ctx, url, 20, 14, 180, '#ffffff', '#111827');
    ctx.fillStyle = '#1f2937';
    ctx.font = '600 13px Inter, sans-serif';
    ctx.textAlign = 'center';
    const lines = wrapTextLines(ctx, cap, 200).slice(0, 2);
    lines.forEach(function (ln, idx) { ctx.fillText(ln, 110, 218 + idx * 18); });
  }

  function updateCalculator() {
    const src = document.getElementById('calcSource').value;
    const cost = Math.max(0, Number(document.getElementById('calcCost').value) || 0);
    const price = Math.max(0, Number(document.getElementById('calcPrice').value) || 0);
    const qty = Math.max(1, Number(document.getElementById('calcQty').value) || 1);
    const rev = price * qty;
    const profit = (price - cost) * qty;
    const margin = rev > 0 ? Math.round((profit / rev) * 100) : 0;
    const days = src === 'kostanay' ? '4–5 дн.' : src === 'kz' ? '2–5 дн.' : '10–15 дн.';

    const fmt = function (n) { return n.toLocaleString('ru-RU') + ' ₸'; };
    document.getElementById('calcRevOut').textContent = fmt(rev);
    document.getElementById('calcProfitOut').textContent = fmt(profit);
    document.getElementById('calcMarginOut').textContent = margin + '% · ' + days;
  }

  function initEvents() {
    document.querySelectorAll('.tab-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        document.querySelectorAll('.tab-btn').forEach(function (b) { b.classList.remove('active'); });
        document.querySelectorAll('.tab-panel').forEach(function (p) { p.classList.remove('active'); });
        btn.classList.add('active');
        document.getElementById('tab-' + btn.dataset.tab).classList.add('active');
        if (btn.dataset.tab === 'ai-qr') updateStandaloneQr();
      });
    });

    document.querySelectorAll('[data-lefttab]').forEach(function (btn) {
      btn.addEventListener('click', function () { switchLeftSubtab(btn.dataset.lefttab); });
    });
    document.querySelectorAll('[data-righttab]').forEach(function (btn) {
      btn.addEventListener('click', function () { switchRightSubtab(btn.dataset.righttab); });
    });
    document.getElementById('goCustomStyleBtn').addEventListener('click', function () { switchLeftSubtab('custom'); });

    document.getElementById('bindingSelect').addEventListener('change', function (e) {
      state.binding = e.target.value;
      renderPreview();
      renderFilmstrip();
      saveProjectState();
    });
    document.getElementById('formatSelect').addEventListener('change', function (e) {
      state.format = e.target.value;
      renderPreview();
      saveProjectState();
    });
    document.getElementById('showGuidesToggle').addEventListener('change', function (e) {
      state.showGuides = e.target.checked;
      renderPreview();
      saveProjectState();
    });
    document.getElementById('showPageNumsToggle').addEventListener('change', function (e) {
      state.showPageNums = e.target.checked;
      renderPreview();
      saveProjectState();
    });

    document.getElementById('newProjectBtn').addEventListener('click', function () {
      if (!confirm('Начать новый проект? Текущие страницы будут сброшены (сохранённые шаблоны останутся).')) return;
      state.pages = [createPage('cover', 'МОЯ ФОТОКНИГА', '2026', '')];
      state.currentPageIdx = 0;
      state.selectedSlotIdx = null;
      syncAllUI();
      saveProjectState();
      showToast('Создан новый проект');
    });

    const dz = document.getElementById('photoDropzone');
    const fileInput = document.getElementById('photoFileInput');
    document.getElementById('pickPhotosBtn').addEventListener('click', function (e) { e.stopPropagation(); fileInput.click(); });
    dz.addEventListener('click', function () { fileInput.click(); });
    dz.addEventListener('dragover', function (e) { e.preventDefault(); dz.classList.add('dragover'); });
    dz.addEventListener('dragleave', function () { dz.classList.remove('dragover'); });
    dz.addEventListener('drop', function (e) {
      e.preventDefault();
      dz.classList.remove('dragover');
      addPhotoFiles(e.dataTransfer.files);
    });
    fileInput.addEventListener('change', function (e) { addPhotoFiles(e.target.files); e.target.value = ''; });
    document.getElementById('autoLayoutBtn').addEventListener('click', runAutoLayout);
    document.getElementById('loadDemoBtn').addEventListener('click', generateDemoPhotos);
    document.getElementById('clearPhotosBtn').addEventListener('click', function () {
      photos = [];
      coverPhotoId = null;
      state.pages.forEach(function (p) { p.slots.forEach(function (s) { s.photoId = null; }); });
      renderPhotoLibrary();
      renderPreview();
      renderFilmstrip();
      showToast('Лента фото очищена');
    });

    const bindStyle = function (id, prop, valElId, transform) {
      document.getElementById(id).addEventListener('input', function (e) {
        const v = transform ? transform(e.target.value) : e.target.value;
        state.style[prop] = v;
        if (valElId) document.getElementById(valElId).textContent = e.target.value;
        renderPreview();
        saveProjectState();
      });
    };
    bindStyle('custCoverBg', 'coverBg');
    bindStyle('custPageBg', 'pageBg');
    bindStyle('custTextColor', 'textColor');
    bindStyle('custAccentColor', 'accentColor');
    bindStyle('custFrameColor', 'frameColor');
    bindStyle('custFontPair', 'fontPair');
    bindStyle('custDecorStyle', 'decorStyle');
    bindStyle('custFrameWidth', 'frameWidth', 'custFrameWidthVal', Number);
    bindStyle('custFrameRadius', 'frameRadius', 'custFrameRadiusVal', Number);
    bindStyle('custMarginPreset', 'marginPreset');
    bindStyle('custCaptionStyle', 'captionStyle');
    bindStyle('custOverlayOpacity', 'bgOverlayOpacity', 'custOverlayVal', function (v) { return Number(v) / 100; });

    document.getElementById('custCoverBgFile').addEventListener('change', async function (e) {
      const f = e.target.files[0];
      if (!f) return;
      state.style.coverBgImg = await compressImageFileToDataUrl(f, 1400, 0.82);
      renderPreview();
      saveProjectState();
      showToast('Фон обложки загружен');
      e.target.value = '';
    });
    document.getElementById('clearCoverBgImgBtn').addEventListener('click', function () {
      state.style.coverBgImg = null;
      renderPreview();
      saveProjectState();
    });
    document.getElementById('custPageBgFile').addEventListener('change', async function (e) {
      const f = e.target.files[0];
      if (!f) return;
      state.style.pageBgImg = await compressImageFileToDataUrl(f, 1400, 0.82);
      renderPreview();
      saveProjectState();
      showToast('Фон страниц загружен');
      e.target.value = '';
    });
    document.getElementById('clearPageBgImgBtn').addEventListener('click', function () {
      state.style.pageBgImg = null;
      renderPreview();
      saveProjectState();
    });

    document.getElementById('saveCustomThemeBtn').addEventListener('click', function () {
      const name = document.getElementById('customNameInput').value.trim() || ('Мой шаблон ' + (customThemes.length + 1));
      const existingIdx = customThemes.findIndex(function (t) { return t.name.toLowerCase() === name.toLowerCase(); });
      const fpLabel = FONT_PAIRS[state.style.fontPair] ? FONT_PAIRS[state.style.fontPair].label : '';
      const tpl = Object.assign(cloneObj(state.style), {
        id: existingIdx >= 0 ? customThemes[existingIdx].id : ('custom_' + uid()),
        name: name,
        isCustom: true,
        desc: 'Свой шаблон · ' + fpLabel
      });
      if (existingIdx >= 0) customThemes[existingIdx] = tpl;
      else customThemes.push(tpl);
      saveCustomThemes();
      state.activeThemeId = tpl.id;
      state.style = cloneObj(tpl);
      renderThemeLists();
      showToast('Шаблон «' + name + '» сохранён в «Мои шаблоны»!');
    });

    document.getElementById('exportThemeJsonBtn').addEventListener('click', function () {
      const name = document.getElementById('customNameInput').value.trim() || state.style.name || 'SkAi_Template';
      const payload = Object.assign(cloneObj(state.style), { name: name, exportedBy: 'SkAi Studio' });
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      triggerDownload(blob, name.replace(/[^\wа-яА-ЯёЁ-]+/g, '_') + '.json');
      showToast('Шаблон экспортирован в .json');
    });
    document.getElementById('importThemeJsonInput').addEventListener('change', function (e) {
      const f = e.target.files[0];
      if (!f) return;
      const reader = new FileReader();
      reader.onload = function () {
        try {
          const obj = JSON.parse(reader.result);
          if (!obj || !obj.pageBg || !obj.coverBg) throw new Error('bad');
          const tpl = Object.assign(cloneObj(BUILTIN_THEMES[0]), obj, {
            id: 'custom_' + uid(),
            name: obj.name || 'Импортированный шаблон',
            isCustom: true
          });
          customThemes.push(tpl);
          saveCustomThemes();
          applyTheme(tpl);
          document.getElementById('customNameInput').value = tpl.name;
          showToast('Шаблон «' + tpl.name + '» импортирован!');
        } catch (err) {
          showToast('Не удалось прочитать файл шаблона (.json)');
        }
      };
      reader.readAsText(f);
      e.target.value = '';
    });

    document.getElementById('addPageBtn').addEventListener('click', function () {
      const favs = state.style.favoriteLayouts || ['2-horiz'];
      const layout = favs[state.pages.length % favs.length] || '2-horiz';
      state.pages.push(createPage(layout, '', '', ''));
      state.currentPageIdx = state.pages.length - 1;
      state.selectedSlotIdx = null;
      syncAllUI();
      saveProjectState();
    });
    document.getElementById('dupPageBtn').addEventListener('click', function () {
      const copy = cloneObj(state.pages[state.currentPageIdx]);
      copy.id = uid();
      state.pages.splice(state.currentPageIdx + 1, 0, copy);
      state.currentPageIdx++;
      syncAllUI();
      saveProjectState();
    });
    document.getElementById('movePageUpBtn').addEventListener('click', function () {
      const i = state.currentPageIdx;
      if (i <= 0) return;
      const tmp = state.pages[i - 1];
      state.pages[i - 1] = state.pages[i];
      state.pages[i] = tmp;
      state.currentPageIdx = i - 1;
      syncAllUI();
      saveProjectState();
    });
    document.getElementById('movePageDownBtn').addEventListener('click', function () {
      const i = state.currentPageIdx;
      if (i >= state.pages.length - 1) return;
      const tmp = state.pages[i + 1];
      state.pages[i + 1] = state.pages[i];
      state.pages[i] = tmp;
      state.currentPageIdx = i + 1;
      syncAllUI();
      saveProjectState();
    });
    document.getElementById('delPageBtn').addEventListener('click', function () {
      if (state.pages.length <= 1) { showToast('Нельзя удалить единственную страницу'); return; }
      state.pages.splice(state.currentPageIdx, 1);
      state.currentPageIdx = Math.max(0, state.currentPageIdx - 1);
      state.selectedSlotIdx = null;
      syncAllUI();
      saveProjectState();
    });

    ['pageTitleInput', 'pageSubtitleInput', 'pageNoteInput'].forEach(function (id, idx) {
      const prop = ['title', 'subtitle', 'note'][idx];
      document.getElementById(id).addEventListener('input', function (e) {
        state.pages[state.currentPageIdx][prop] = e.target.value;
        renderPreview();
        saveProjectState();
      });
    });
    document.getElementById('pageBgOverrideInput').addEventListener('input', function (e) {
      state.pages[state.currentPageIdx].bgOverride = e.target.value;
      renderPreview();
      saveProjectState();
    });
    document.getElementById('resetPageBgBtn').addEventListener('click', function () {
      state.pages[state.currentPageIdx].bgOverride = null;
      syncInspectorUI();
      renderPreview();
      saveProjectState();
    });
    document.getElementById('applyPageQrBtn').addEventListener('click', function () {
      const url = document.getElementById('quickQrUrl').value.trim();
      const cap = document.getElementById('quickQrCaption').value.trim();
      state.pages[state.currentPageIdx].qrUrl = url;
      state.pages[state.currentPageIdx].qrCaption = cap;
      syncInspectorUI();
      renderPreview();
      saveProjectState();
      showToast(url ? 'QR-код добавлен на страницу' : 'Введите ссылку на видео');
    });
    document.getElementById('removePageQrBtn').addEventListener('click', function () {
      state.pages[state.currentPageIdx].qrUrl = '';
      syncInspectorUI();
      renderPreview();
      saveProjectState();
      showToast('QR-код убран со страницы');
    });

    const canvas = document.getElementById('previewCanvas');
    function canvasCoords(e) {
      const rect = canvas.getBoundingClientRect();
      return {
        x: (e.clientX - rect.left) * (canvas.width / rect.width),
        y: (e.clientY - rect.top) * (canvas.height / rect.height)
      };
    }
    canvas.addEventListener('mousedown', function (e) {
      const pt = canvasCoords(e);
      const hitIdx = lastSlotRects.findIndex(function (r) {
        return pt.x >= r.x && pt.x <= r.x + r.w && pt.y >= r.y && pt.y <= r.y + r.h;
      });
      if (hitIdx >= 0) {
        const page = state.pages[state.currentPageIdx];
        if (state.swapSourceSlotIdx !== null && state.swapSourceSlotIdx !== hitIdx) {
          const a = page.slots[state.swapSourceSlotIdx];
          page.slots[state.swapSourceSlotIdx] = page.slots[hitIdx];
          page.slots[hitIdx] = a;
          state.swapSourceSlotIdx = null;
          state.selectedSlotIdx = hitIdx;
          syncInspectorUI();
          renderPreview();
          showToast('Фото поменялись местами!');
          return;
        }
        state.selectedSlotIdx = hitIdx;
        switchRightSubtab('slot');
        syncInspectorUI();
        renderPreview();
        const s = page.slots[hitIdx];
        if (s && s.photoId) {
          isDraggingSlot = true;
          dragStart = { x: pt.x, y: pt.y, panX: s.panX || 0, panY: s.panY || 0, rect: lastSlotRects[hitIdx] };
        }
      } else {
        state.selectedSlotIdx = null;
        state.swapSourceSlotIdx = null;
        syncInspectorUI();
        renderPreview();
      }
    });
    window.addEventListener('mousemove', function (e) {
      if (!isDraggingSlot || !dragStart || state.selectedSlotIdx === null) return;
      const pt = canvasCoords(e);
      const dxPct = ((pt.x - dragStart.x) / dragStart.rect.w) * 100;
      const dyPct = ((pt.y - dragStart.y) / dragStart.rect.h) * 100;
      const s = state.pages[state.currentPageIdx].slots[state.selectedSlotIdx];
      s.panX = Math.max(-50, Math.min(50, Math.round(dragStart.panX + dxPct)));
      s.panY = Math.max(-50, Math.min(50, Math.round(dragStart.panY + dyPct)));
      document.getElementById('slotPanX').value = s.panX;
      document.getElementById('slotPanXVal').textContent = String(s.panX);
      document.getElementById('slotPanY').value = s.panY;
      document.getElementById('slotPanYVal').textContent = String(s.panY);
      renderPreview();
    });
    window.addEventListener('mouseup', function () { isDraggingSlot = false; dragStart = null; });

    const bindSlotRange = function (id, prop, valId) {
      document.getElementById(id).addEventListener('input', function (e) {
        if (state.selectedSlotIdx === null) return;
        state.pages[state.currentPageIdx].slots[state.selectedSlotIdx][prop] = Number(e.target.value);
        document.getElementById(valId).textContent = e.target.value;
        renderPreview();
      });
    };
    bindSlotRange('slotZoom', 'zoom', 'slotZoomVal');
    bindSlotRange('slotPanX', 'panX', 'slotPanXVal');
    bindSlotRange('slotPanY', 'panY', 'slotPanYVal');
    bindSlotRange('fBright', 'bright', 'fBrightVal');
    bindSlotRange('fContrast', 'contrast', 'fContrastVal');
    bindSlotRange('fSat', 'sat', 'fSatVal');
    bindSlotRange('fWarm', 'warm', 'fWarmVal');

    document.getElementById('slotCaptionInput').addEventListener('input', function (e) {
      if (state.selectedSlotIdx === null) return;
      state.pages[state.currentPageIdx].slots[state.selectedSlotIdx].caption = e.target.value;
      renderPreview();
      saveProjectState();
    });
    document.getElementById('slotRotateLeftBtn').addEventListener('click', function () {
      if (state.selectedSlotIdx === null) return;
      const s = state.pages[state.currentPageIdx].slots[state.selectedSlotIdx];
      s.rotate = ((s.rotate || 0) - 90 + 360) % 360;
      renderPreview();
    });
    document.getElementById('slotRotateRightBtn').addEventListener('click', function () {
      if (state.selectedSlotIdx === null) return;
      const s = state.pages[state.currentPageIdx].slots[state.selectedSlotIdx];
      s.rotate = ((s.rotate || 0) + 90) % 360;
      renderPreview();
    });
    document.getElementById('slotResetCropBtn').addEventListener('click', function () {
      if (state.selectedSlotIdx === null) return;
      const s = state.pages[state.currentPageIdx].slots[state.selectedSlotIdx];
      s.zoom = 100; s.panX = 0; s.panY = 0; s.rotate = 0;
      syncInspectorUI();
      renderPreview();
    });
    document.getElementById('clearSlotBtn').addEventListener('click', function () {
      if (state.selectedSlotIdx === null) return;
      state.pages[state.currentPageIdx].slots[state.selectedSlotIdx] = createEmptySlot();
      syncInspectorUI();
      renderPreview();
      renderFilmstrip();
    });
    document.getElementById('swapSlotBtn').addEventListener('click', function () {
      if (state.selectedSlotIdx === null) return;
      state.swapSourceSlotIdx = state.selectedSlotIdx;
      showToast('Теперь кликните по другому слоту на странице, чтобы поменять фото местами');
    });
    document.getElementById('replaceSlotFileInput').addEventListener('change', function (e) {
      const f = e.target.files[0];
      if (!f || state.selectedSlotIdx === null) return;
      const url = URL.createObjectURL(f);
      const img = new Image();
      img.onload = function () {
        const id = uid();
        photos.push({ id: id, name: f.name, url: url, img: img, width: img.naturalWidth, height: img.naturalHeight });
        state.pages[state.currentPageIdx].slots[state.selectedSlotIdx].photoId = id;
        renderPhotoLibrary();
        renderPreview();
        renderFilmstrip();
      };
      img.src = url;
      e.target.value = '';
    });

    document.querySelectorAll('[data-filter-preset]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (state.selectedSlotIdx === null) return;
        const s = state.pages[state.currentPageIdx].slots[state.selectedSlotIdx];
        const p = btn.dataset.filterPreset;
        if (p === 'auto') { s.bright = 106; s.contrast = 112; s.sat = 114; s.warm = 4; }
        else if (p === 'warm') { s.bright = 105; s.contrast = 106; s.sat = 118; s.warm = 18; }
        else if (p === 'film') { s.bright = 102; s.contrast = 118; s.sat = 88; s.warm = 22; }
        else if (p === 'bw') { s.bright = 104; s.contrast = 118; s.sat = 0; s.warm = 0; }
        else { s.bright = 100; s.contrast = 100; s.sat = 100; s.warm = 0; }
        syncInspectorUI();
        renderPreview();
      });
    });

    document.getElementById('openExportModalBtn').addEventListener('click', openExportModal);
    document.getElementById('closeExportModalBtn').addEventListener('click', function () {
      document.getElementById('exportModal').hidden = true;
    });
    document.getElementById('exportModal').addEventListener('click', function (e) {
      if (e.target.id === 'exportModal') document.getElementById('exportModal').hidden = true;
    });
    document.getElementById('expCurrentPngBtn').addEventListener('click', exportCurrentPng);
    document.getElementById('expAllZipBtn').addEventListener('click', exportAllZip);
    document.getElementById('expPdfBtn').addEventListener('click', exportPdf);

    document.getElementById('qrTabUrl').addEventListener('input', updateStandaloneQr);
    document.getElementById('qrTabCaption').addEventListener('input', updateStandaloneQr);
    document.getElementById('qrAddToPageBtn').addEventListener('click', function () {
      const url = document.getElementById('qrTabUrl').value.trim();
      if (!url) { showToast('Введите ссылку на видео'); return; }
      const cap = document.getElementById('qrTabCaption').value.trim();
      state.pages[state.currentPageIdx].qrUrl = url;
      state.pages[state.currentPageIdx].qrCaption = cap;
      syncInspectorUI();
      renderPreview();
      saveProjectState();
      showToast('QR-код добавлен на текущую страницу конструктора!');
    });
    document.getElementById('qrDownloadPngBtn').addEventListener('click', function () {
      updateStandaloneQr();
      const canvas = document.getElementById('qrStandaloneCanvas');
      canvas.toBlob(function (b) { triggerDownload(b, 'SkAi_QR_video.png'); }, 'image/png');
      showToast('QR-код сохранён в PNG');
    });

    document.querySelectorAll('.copy-btn').forEach(function (btn) {
      btn.addEventListener('click', async function () {
        const el = document.getElementById(btn.dataset.copyTarget);
        if (!el) return;
        try {
          await navigator.clipboard.writeText(el.textContent);
          showToast('Скопировано в буфер обмена!');
        } catch (e) {
          showToast('Выделите и скопируйте текст вручную');
        }
      });
    });

    document.getElementById('calcSource').addEventListener('change', function (e) {
      const v = e.target.value;
      if (v === 'kostanay') { document.getElementById('calcCost').value = 5000; document.getElementById('calcPrice').value = 14000; }
      else if (v === 'kz') { document.getElementById('calcCost').value = 6500; document.getElementById('calcPrice').value = 15000; }
      else { document.getElementById('calcCost').value = 3500; document.getElementById('calcPrice').value = 11000; }
      updateCalculator();
    });
    ['calcCost', 'calcPrice', 'calcQty'].forEach(function (id) {
      document.getElementById(id).addEventListener('input', updateCalculator);
    });
  }

  loadProjectState();
  initEvents();
  syncAllUI();
  updateCalculator();
  updateStandaloneQr();
})();
