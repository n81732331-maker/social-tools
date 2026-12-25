(function () {
  // ===== EDIT THESE =====
  var BRAND = 'publixxo';
  var LINKS = [
    { label: 'Home', href: '/' },
    { label: 'video maker', href: '/images-voices-to-video.html' },
    { label: 'video converter', href: '/video-converter.html' },
    { label: 'Audio Recorder', href: '/pc-audio-recorder.html' },
    { label: 'Image converter', href: '/image-converter.html' },
    { label: 'Image converter', href: '/downloader.html' },
    { label: 'Contact', href: '/contact.html' }
  ];
  var CTA = { label: 'Get Started', href: '/contact.html' };
  // ======================

  var css = `
  .nb-header{position:sticky;top:0;z-index:9999;background:#0f172a;box-shadow:0 2px 12px rgba(0,0,0,.25);font-family:system-ui,Segoe UI,Arial,sans-serif}
  .nb-inner{max-width:1200px;margin:auto;padding:0 20px;height:64px;display:flex;align-items:center;justify-content:space-between}
  .nb-brand{color:#fff;font-size:22px;font-weight:700;text-decoration:none}
  .nb-menu{display:flex;align-items:center;gap:28px;list-style:none;margin:0;padding:0}
  .nb-menu a{color:#cbd5e1;text-decoration:none;font-size:15px;font-weight:500;transition:color .2s}
  .nb-menu a:hover,.nb-menu a.active{color:#fff}
  .nb-cta{background:#3b82f6;color:#fff !important;padding:9px 18px;border-radius:8px}
  .nb-cta:hover{background:#2563eb}
  .nb-toggle{display:none;background:none;border:0;cursor:pointer;padding:6px}
  .nb-toggle span{display:block;width:24px;height:2px;background:#fff;margin:5px 0;transition:.3s}
  .nb-toggle.open span:nth-child(1){transform:translateY(7px) rotate(45deg)}
  .nb-toggle.open span:nth-child(2){opacity:0}
  .nb-toggle.open span:nth-child(3){transform:translateY(-7px) rotate(-45deg)}
  @media(max-width:800px){
    .nb-toggle{display:block}
    .nb-menu{position:absolute;top:64px;left:0;right:0;background:#0f172a;flex-direction:column;align-items:flex-start;gap:0;padding:8px 20px 20px;display:none;border-top:1px solid #1e293b}
    .nb-menu.open{display:flex}
    .nb-menu li{width:100%;padding:12px 0;border-bottom:1px solid #1e293b}
    .nb-menu li:last-child{border:0;padding-bottom:0}
    .nb-cta{display:inline-block}
  }`;

  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  var path = location.pathname.replace(/\/index\.html$/, '/') || '/';
  var items = LINKS.map(function (l) {
    var active = path === l.href ? ' class="active"' : '';
    return '<li><a href="' + l.href + '"' + active + '>' + l.label + '</a></li>';
  }).join('');

  var html =
    '<header class="nb-header"><div class="nb-inner">' +
      '<a class="nb-brand" href="/">' + BRAND + '</a>' +
      '<button class="nb-toggle" aria-label="Toggle menu"><span></span><span></span><span></span></button>' +
      '<ul class="nb-menu">' + items +
        '<li><a class="nb-cta" href="' + CTA.href + '">' + CTA.label + '</a></li>' +
      '</ul>' +
    '</div></header>';

  function mount() {
    var target = document.getElementById('navbar');
    if (target) target.innerHTML = html;
    else document.body.insertAdjacentHTML('afterbegin', html);

    var btn = document.querySelector('.nb-toggle');
    var menu = document.querySelector('.nb-menu');
    btn.addEventListener('click', function () {
      btn.classList.toggle('open');
      menu.classList.toggle('open');
    });
    menu.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        btn.classList.remove('open');
        menu.classList.remove('open');
      }
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})();
