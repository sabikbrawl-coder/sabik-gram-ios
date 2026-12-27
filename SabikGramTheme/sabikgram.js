/* Сабик Грам — визуальная кастомизация поверх Telegram Web.
   Скрипт только оформляет интерфейс: не читает переписку и ничего никуда не отправляет. */
(function () {
  'use strict';

  var STYLE_ID = 'sabikgram-style';
  var BADGE_ID = 'sabikgram-badge';
  var current = null;

  var DEFAULTS = {
    theme: 'tg', accent: 'auto', bubble: 'default', chatBg: 'default', font: 'system',
    radius: 16, glow: false, squareAvatars: false, hideStories: false,
    noAnimations: false, glass: false, badge: false
  };

  var THEMES = {
    tg: null,
    neon: {
      dark: true, accent: '#ff2d95', outAccent: '#ff86c8',
      bg: '#080a16', surface: '#10142b', msg: '#181d3a', out: '#361546',
      text: '#f5f2ff', subtext: '#a79fc9', border: '#252a52', secondary: '#5d6691',
      input: '#0d1124', menu: 'rgba(14,18,38,.94)', green: '#3dffb0', danger: '#ff5c7a', saved: '#ff2d95'
    },
    cyber: {
      dark: true, accent: '#00e5ff', outAccent: '#7af4ff',
      bg: '#03070f', surface: '#081420', msg: '#0c1d2d', out: '#0b3442',
      text: '#eefcff', subtext: '#8fb3c4', border: '#143246', secondary: '#4f7b90',
      input: '#07111b', menu: 'rgba(9,22,34,.94)', green: '#38ffd0', danger: '#ff4d7a', saved: '#00e5ff'
    },
    sunset: {
      dark: true, accent: '#ff7a59', outAccent: '#ffb38a',
      bg: '#170b18', surface: '#251224', msg: '#31182e', out: '#571f3c',
      text: '#fff3ee', subtext: '#c9a5b8', border: '#48253f', secondary: '#8c6076',
      input: '#1d0e1d', menu: 'rgba(33,16,33,.94)', green: '#7fe3a1', danger: '#ff5964', saved: '#ffb84d'
    },
    matrix: {
      dark: true, accent: '#39ff88', outAccent: '#9cffc2',
      bg: '#020a05', surface: '#06130a', msg: '#0a1f11', out: '#0e3a22',
      text: '#eafff1', subtext: '#84b896', border: '#164225', secondary: '#4b7a5b',
      input: '#051008', menu: 'rgba(6,20,11,.94)', green: '#39ff88', danger: '#ff6b6b', saved: '#39ff88'
    },
    midnight: {
      dark: true, accent: '#6ea8ff', outAccent: '#a9cbff',
      bg: '#060b16', surface: '#0c1424', msg: '#131e34', out: '#1a3a67',
      text: '#f0f5ff', subtext: '#93a6c9', border: '#1d2d4a', secondary: '#566a8c',
      input: '#0a1120', menu: 'rgba(11,19,34,.94)', green: '#6fe3b0', danger: '#ff607f', saved: '#6ea8ff'
    },
    light: {
      dark: false, accent: '#6c5ce7', outAccent: '#6c5ce7',
      bg: '#f2f1fa', surface: '#ffffff', msg: '#ffffff', out: '#e9e4ff',
      text: '#17142b', subtext: '#6d6889', border: '#dedaf0', secondary: '#b6b1d0',
      input: '#ffffff', menu: 'rgba(255,255,255,.95)', green: '#0f9d6a', danger: '#e0445a', saved: '#6c5ce7'
    }
  };

  var CHAT_BGS = {
    aurora: 'radial-gradient(circle at 12% 8%, rgba(0,229,255,.36), transparent 42%), radial-gradient(circle at 88% 18%, rgba(255,45,135,.34), transparent 44%), radial-gradient(circle at 52% 100%, rgba(123,92,255,.42), transparent 52%), linear-gradient(160deg,#080b1a 0%,#101534 55%,#090c1c 100%)',
    neon: 'radial-gradient(circle at 50% 0%, rgba(255,45,135,.40), transparent 52%), radial-gradient(circle at 0% 100%, rgba(0,229,255,.36), transparent 50%), radial-gradient(circle at 100% 85%, rgba(125,92,255,.34), transparent 48%), linear-gradient(160deg,#070916 0%,#0d1230 60%,#070916 100%)',
    sunset: 'radial-gradient(circle at 20% 15%, rgba(255,180,90,.46), transparent 44%), radial-gradient(circle at 85% 25%, rgba(255,90,120,.44), transparent 46%), radial-gradient(circle at 50% 100%, rgba(120,40,160,.42), transparent 55%), linear-gradient(170deg,#1b0a22 0%,#3a123a 45%,#160b20 100%)',
    space: 'radial-gradient(circle at 12% 22%, rgba(255,255,255,.9) 0 1px, transparent 1.6px), radial-gradient(circle at 78% 14%, rgba(255,255,255,.8) 0 1px, transparent 1.5px), radial-gradient(circle at 42% 38%, rgba(255,255,255,.65) 0 1px, transparent 1.4px), radial-gradient(circle at 88% 58%, rgba(255,255,255,.8) 0 1px, transparent 1.6px), radial-gradient(circle at 22% 72%, rgba(255,255,255,.7) 0 1px, transparent 1.5px), radial-gradient(circle at 60% 86%, rgba(255,255,255,.6) 0 1px, transparent 1.4px), radial-gradient(circle at 70% 20%, rgba(110,168,255,.36), transparent 46%), radial-gradient(circle at 18% 80%, rgba(255,45,135,.28), transparent 48%), linear-gradient(180deg,#040611 0%,#0a1230 60%,#05070f 100%)',
    matrix: 'repeating-linear-gradient(0deg, rgba(57,255,136,.075) 0 1px, transparent 1px 28px), repeating-linear-gradient(90deg, rgba(57,255,136,.055) 0 1px, transparent 1px 28px), radial-gradient(circle at 50% 8%, rgba(57,255,136,.28), transparent 52%), radial-gradient(circle at 50% 100%, rgba(0,120,70,.30), transparent 55%), linear-gradient(180deg,#020a05 0%,#04120a 100%)'
  };

  var FONTS = {
    system: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Segoe UI', Roboto, Arial, sans-serif",
    rounded: "ui-rounded, 'SF Pro Rounded', 'Avenir Next', 'Segoe UI', sans-serif",
    mono: "ui-monospace, 'SF Mono', Menlo, Consolas, monospace",
    serif: "ui-serif, Georgia, 'Times New Roman', serif"
  };

  function clamp01(x) { return Math.max(0, Math.min(1, x)); }
  function normHex(hex) {
    if (typeof hex !== 'string') return null;
    var h = hex.trim();
    if (/^#[0-9a-fA-F]{3}$/.test(h)) h = '#' + h[1] + h[1] + h[2] + h[2] + h[3] + h[3];
    return /^#[0-9a-fA-F]{6}$/.test(h) ? h.toLowerCase() : null;
  }
  function toRgb(hex) {
    var h = normHex(hex) || '#000000';
    return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  }
  function rgbToHex(rgb) {
    return '#' + rgb.map(function (v) {
      var s = Math.max(0, Math.min(255, Math.round(v))).toString(16);
      return s.length < 2 ? '0' + s : s;
    }).join('');
  }
  function mix(a, b, weightA) {
    var x = toRgb(a), y = toRgb(b), t = clamp01(weightA);
    return rgbToHex([x[0] * t + y[0] * (1 - t), x[1] * t + y[1] * (1 - t), x[2] * t + y[2] * (1 - t)]);
  }
  function lighten(hex, t) { return mix(hex, '#ffffff', 1 - clamp01(t)); }
  function darken(hex, t) { return mix(hex, '#000000', 1 - clamp01(t)); }
  function rgba(hex, alpha) { return 'rgba(' + toRgb(hex).join(', ') + ', ' + alpha + ')'; }
  function parseColor(str) {
    if (!str) return null;
    str = String(str).trim();
    if (/^#[0-9a-fA-F]{3,8}$/.test(str)) return toRgb(str.slice(0, 7));
    var m = str.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/i);
    return m ? [+m[1], +m[2], +m[3]] : null;
  }
  function detectDark() {
    try {
      var raw = getComputedStyle(document.documentElement).getPropertyValue('--primary-text-color');
      var c = parseColor(raw);
      if (c) return (0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]) > 150;
    } catch (e) {}
    try { return !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches); } catch (e) {}
    return false;
  }

  function normalize(cfg) {
    var c = {};
    for (var k in DEFAULTS) c[k] = (cfg && cfg[k] !== undefined && cfg[k] !== null) ? cfg[k] : DEFAULTS[k];
    if (!THEMES.hasOwnProperty(c.theme)) c.theme = 'tg';
    if (!FONTS.hasOwnProperty(c.font)) c.font = 'system';
    if (!CHAT_BGS.hasOwnProperty(c.chatBg)) c.chatBg = 'default';
    if (['default', 'neon', 'glass', 'minimal'].indexOf(c.bubble) < 0) c.bubble = 'default';
    if (!(c.accent === 'auto' || normHex(c.accent))) c.accent = 'auto';
    c.radius = Math.max(4, Math.min(28, Number(c.radius) || 16));
    return c;
  }

  function buildCss(cfg) {
    var theme = THEMES[cfg.theme] || null;
    var explicitAccent = cfg.accent !== 'auto' ? normHex(cfg.accent) : null;
    var accent = explicitAccent || (theme ? theme.accent : null);
    var dark = theme ? theme.dark : detectDark();
    var fallbackAccent = dark ? '#8774e1' : '#3390ec';
    var visualAccent = accent || fallbackAccent;
    var vars = {};

    function setRaw(k, v) { vars[k] = v + ' !important'; }
    function setColor(k, hex) {
      setRaw(k, hex);
      setRaw(k + '-rgb', toRgb(hex).join(', '));
    }

    if (theme) {
      setColor('--surface-color', theme.surface);
      setColor('--background-color', theme.bg);
      setColor('--body-background-color', theme.bg);
      setColor('--message-background-color', theme.msg);
      setColor('--message-out-background-color', theme.out);
      setColor('--primary-text-color', theme.text);
      setColor('--secondary-text-color', theme.subtext);
      setColor('--primary-color', theme.accent);
      setColor('--link-color', theme.accent);
      setColor('--saved-color', theme.saved || theme.accent);
      setColor('--message-out-primary-color', theme.outAccent || lighten(theme.accent, 0.3));
      setColor('--green-color', theme.green);
      setColor('--danger-color', theme.danger);
      setRaw('--border-color', theme.border);
      setRaw('--secondary-color', theme.secondary);
      setColor('--input-search-background-color', theme.input);
      setRaw('--menu-background-color', theme.menu);
      setRaw('--message-out-time-color', theme.dark ? 'rgba(255, 255, 255, .62)' : 'rgba(23, 20, 43, .55)');
      setRaw('--message-out-status-color', theme.outAccent || theme.accent);
    }

    var outBg = theme ? theme.out : null;
    if (explicitAccent) {
      setColor('--primary-color', explicitAccent);
      setColor('--link-color', explicitAccent);
      setColor('--saved-color', explicitAccent);
      var outAcc = dark ? lighten(explicitAccent, 0.34) : darken(explicitAccent, 0.12);
      setColor('--message-out-primary-color', outAcc);
      setRaw('--message-out-time-color', dark ? 'rgba(255, 255, 255, .62)' : 'rgba(23, 20, 43, .55)');
      setRaw('--message-out-status-color', outAcc);
      if (cfg.bubble !== 'glass') {
        outBg = dark
          ? mix(explicitAccent, theme ? theme.surface : '#1f1f1f', 0.28)
          : mix(explicitAccent, '#ffffff', 0.16);
        setColor('--message-out-background-color', outBg);
      }
    }

    if (cfg.bubble === 'neon') {
      var neonAccent = explicitAccent || (theme ? theme.accent : visualAccent);
      var neonBase = theme ? theme.surface : (dark ? '#1f1f1f' : '#ffffff');
      outBg = dark ? mix(neonAccent, neonBase, 0.30) : mix(neonAccent, '#ffffff', 0.16);
      setColor('--message-out-background-color', outBg);
    }

    var accentRgb = toRgb(visualAccent).join(', ');
    var surfaceHex = theme ? theme.surface : (dark ? '#212121' : '#ffffff');
    var surfaceRgb = toRgb(surfaceHex).join(', ');
    var inHex = theme ? theme.msg : (dark ? '#212121' : '#ffffff');

    var rules = [];
    rules.push(':root, html { --sg-accent: ' + visualAccent + '; --sg-accent-rgb: ' + accentRgb + '; --sg-radius: ' + cfg.radius + 'px; }');
    var varNames = Object.keys(vars);
    if (varNames.length) {
      rules.push(':root, html { ' + varNames.map(function (k) { return k + ': ' + vars[k] + ';'; }).join(' ') + ' }');
    }

    // Форма пузырей
    rules.push('.bubble .bubble-content, .bubble.is-in .bubble-content, .bubble.is-out .bubble-content { border-radius: var(--sg-radius) !important; }');
    if (cfg.bubble === 'minimal') {
      rules.push('.bubble .bubble-content { box-shadow: none !important; border: 1px solid rgba(128,128,128,.22) !important; }');
    }

    // Стили пузырей
    if (cfg.bubble === 'neon' || cfg.glow) {
      rules.push('.bubble.is-out .bubble-content { box-shadow: 0 0 0 1px rgba(' + accentRgb + ', .58), 0 0 18px rgba(' + accentRgb + ', .46), 0 1px 2px rgba(0,0,0,.3) !important; }');
      rules.push('.bubble.is-in .bubble-content { box-shadow: 0 0 0 1px rgba(' + accentRgb + ', .2), 0 1px 3px rgba(0,0,0,.22) !important; }');
    }
    if (cfg.bubble === 'glass') {
      var glassOut = outBg || (dark ? mix(visualAccent, '#1f1f1f', 0.28) : mix(visualAccent, '#ffffff', 0.16));
      rules.push('.bubble.is-in .bubble-content { background-color: ' + rgba(inHex, 0.62) + ' !important; -webkit-backdrop-filter: blur(16px) saturate(150%); backdrop-filter: blur(16px) saturate(150%); box-shadow: 0 0 0 1px rgba(255,255,255,.16), 0 8px 24px rgba(0,0,0,.18) !important; }');
      rules.push('.bubble.is-out .bubble-content { background-color: ' + rgba(glassOut, 0.58) + ' !important; -webkit-backdrop-filter: blur(16px) saturate(160%); backdrop-filter: blur(16px) saturate(160%); box-shadow: 0 0 0 1px rgba(' + accentRgb + ', .42), 0 8px 24px rgba(0,0,0,.24) !important; }');
    }

    // Фон чата
    if (cfg.chatBg !== 'default' && CHAT_BGS[cfg.chatBg]) {
      rules.push('.bubbles { background-image: ' + CHAT_BGS[cfg.chatBg] + ' !important; background-size: cover !important; background-position: center center !important; background-repeat: no-repeat !important; background-attachment: scroll !important; }');
    }

    // Шрифт
    if (cfg.font !== 'system' && FONTS[cfg.font]) {
      rules.push('body, button, input, textarea, select, .bubble, .chatlist, .chatlist-chat, .topbar, .sidebar-header, .menu, .popup, .chat-input { font-family: ' + FONTS[cfg.font] + ' !important; }');
    }

    // Квадратные аватары
    if (cfg.squareAvatars) {
      rules.push('.avatar { border-radius: 24% !important; overflow: hidden !important; } .avatar-photo, .avatar img { border-radius: inherit !important; }');
    }

    // Скрыть истории
    if (cfg.hideStories) {
      rules.push('.stories-list, .story, #stories-viewer { display: none !important; }');
    }

    // Отключить анимации
    if (cfg.noAnimations) {
      rules.push('*, *::before, *::after { animation-duration: .001ms !important; animation-delay: 0s !important; animation-iteration-count: 1 !important; transition-duration: .001ms !important; transition-delay: 0s !important; scroll-behavior: auto !important; }');
    }

    // Стеклянные панели
    if (cfg.glass) {
      rules.push('.topbar, .sidebar-header { background-color: rgba(' + surfaceRgb + ', .72) !important; -webkit-backdrop-filter: blur(18px) saturate(150%) !important; backdrop-filter: blur(18px) saturate(150%) !important; }');
      rules.push('.chatlist { background-color: rgba(' + surfaceRgb + ', .84) !important; }');
    }

    // Плашка «Сабик Грам»
    rules.push('#' + BADGE_ID + ' { position: fixed !important; left: 12px !important; bottom: calc(env(safe-area-inset-bottom, 0px) + 86px) !important; z-index: 2147483000 !important; pointer-events: none !important; padding: 5px 11px 6px !important; border-radius: 999px !important; font: 800 11px/1.15 -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif !important; letter-spacing: .35px !important; color: #fff !important; background: linear-gradient(135deg, rgba(' + accentRgb + ', .95), rgba(10,10,24,.86)) !important; border: 1px solid rgba(255,255,255,.3) !important; box-shadow: 0 0 18px rgba(' + accentRgb + ', .6), 0 4px 14px rgba(0,0,0,.35) !important; text-shadow: 0 1px 4px rgba(0,0,0,.4) !important; white-space: nowrap !important; }');

    return rules.join('\n');
  }

  function ensureBadge(show) {
    var badge = document.getElementById(BADGE_ID);
    if (!show) {
      if (badge) badge.remove();
      return;
    }
    if (!document.body) return;
    if (!badge) {
      badge = document.createElement('div');
      badge.id = BADGE_ID;
      badge.setAttribute('aria-hidden', 'true');
      badge.textContent = '✦ Сабик Грам';
      document.body.appendChild(badge);
    } else if (badge.parentNode !== document.body) {
      document.body.appendChild(badge);
    }
  }

  function ensure(force) {
    if (!current) return;
    var style = document.getElementById(STYLE_ID);
    if (!style) {
      style = document.createElement('style');
      style.id = STYLE_ID;
      (document.head || document.documentElement).appendChild(style);
    }
    var css = current._css;
    if (style.textContent !== css) style.textContent = css;
    ensureBadge(!!current.badge);
    if (document.title !== 'Сабик Грам') {
      try { document.title = 'Сабик Грам'; } catch (e) {}
    }
    if (force !== true) { /* без лишних действий */ }
  }

  function apply(cfg) {
    current = normalize(cfg || {});
    current._css = buildCss(current);
    ensure();
    return true;
  }

  window.SabikGram = {
    version: '1.0',
    installed: true,
    apply: apply,
    refresh: function () { ensure(); }
  };

  // Telegram — SPA: периодически проверяем, что наш стиль и плашка на месте.
  try {
    setInterval(function () { ensure(); }, 1800);
  } catch (e) {}
})();
