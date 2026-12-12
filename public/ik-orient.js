/* IK 横竖屏切换过渡：先压暗/轻微缩放，等 WebView 完成重排后再淡回，避免 UI 卡在旧方向 */
(function () {
  if (window.IKOrientation) return;
  var root = document.documentElement;
  var veil = null;
  var timer = null;
  var lastW = window.innerWidth || 0;
  var lastH = window.innerHeight || 0;
  var lastMode = lastW > lastH ? 'l' : 'p';

  function ensureStyle() {
    if (document.getElementById('ikOrientationStyle')) return;
    var st = document.createElement('style');
    st.id = 'ikOrientationStyle';
    st.textContent =
      '#ikOrientationVeil{position:fixed;inset:0;z-index:99999;pointer-events:none;opacity:0;' +
      'background:radial-gradient(circle at 50% 45%,rgba(8,16,28,.18),rgba(2,5,9,.52));' +
      'backdrop-filter:blur(2px);-webkit-backdrop-filter:blur(2px);transition:opacity .16s ease}' +
      '#ikOrientationVeil.on{opacity:1}' +
      'html.ik-rotating #hud,html.ik-rotating #start,html.ik-rotating #over,html.ik-rotating #pause,' +
      'html.ik-rotating #paused,html.ik-rotating #down,html.ik-rotating #feed,html.ik-rotating #radar,' +
      'html.ik-rotating #joystick,html.ik-rotating #fire,html.ik-rotating #reload,html.ik-rotating #jump,' +
      'html.ik-rotating #crouch,html.ik-rotating #ads,html.ik-rotating .top,html.ik-rotating #wcbar,' +
      'html.ik-rotating .side,html.ik-rotating .sheet,html.ik-rotating #xbtn,html.ik-rotating #xbtn2,' +
      'html.ik-rotating #xbtn3,html.ik-rotating #xbtn4,html.ik-rotating #xbtn5,' +
      'html.ik-rotating canvas{transition:opacity .28s ease,transform .28s cubic-bezier(.2,.8,.2,1);' +
      'opacity:.5;transform:scale(.992)}' +
      'html.ik-rotating #ikOrientationVeil{opacity:1}';
    document.head.appendChild(st);
  }

  function ensureVeil() {
    if (veil && veil.parentNode) return;
    veil = document.createElement('div');
    veil.id = 'ikOrientationVeil';
    (document.body || root).appendChild(veil);
  }

  function end() {
    root.classList.remove('ik-rotating');
    if (veil) veil.classList.remove('on');
    clearTimeout(timer);
    timer = null;
  }

  function start() {
    ensureStyle();
    ensureVeil();
    root.classList.add('ik-rotating');
    if (veil) veil.classList.add('on');
    clearTimeout(timer);
    // 两帧后再让游戏按新视口重算；部分 WebView 的 innerWidth 会延迟一帧
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        try {
          if (typeof window.IKResize === 'function') window.IKResize();
          window.dispatchEvent(new Event('ik-orient-layout'));
        } catch (e) {}
      });
    });
    timer = setTimeout(end, 430);
  }

  function check(force) {
    var w = window.innerWidth || 0;
    var h = window.innerHeight || 0;
    var mode = w > h ? 'l' : 'p';
    var big = Math.abs(w - lastW) > 120 || Math.abs(h - lastH) > 120;
    if (force || mode !== lastMode || big) {
      lastW = w;
      lastH = h;
      lastMode = mode;
      start();
    }
  }

  window.addEventListener('orientationchange', function () {
    setTimeout(function () { check(true); }, 50);
  });
  window.addEventListener('resize', function () { check(false); });
  if (window.screen && window.screen.orientation && window.screen.orientation.addEventListener) {
    window.screen.orientation.addEventListener('change', function () { check(true); });
  }

  window.IKOrientation = {
    refresh: function () { check(true); },
    end: end
  };
})();
