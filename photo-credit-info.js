/* Photo credit (i) control. Moves each .photo-credit[data-credit-info] caption into a popover that opens on
   hover (mouse), click or tap, and keyboard focus. Esc or a tap outside closes it. Without this script the caption
   simply stays visible. The credit text and its links remain in the page, inside the popover. */
(function () {
  var me = document.currentScript;
  var allUrl = new URL('photo-credits.html', me && me.src ? me.src : location.href).href;
  var items = [], uid = 0;
  function open(it) {
    items.forEach(function (o) { if (o !== it) close(o); });
    it.btn.setAttribute('aria-expanded', 'true');
    it.pop.classList.add('is-open');
  }
  function close(it) {
    it.pinned = false;
    clearTimeout(it.t);
    it.btn.setAttribute('aria-expanded', 'false');
    it.pop.classList.remove('is-open');
  }
  Array.prototype.forEach.call(document.querySelectorAll('.photo-credit[data-credit-info]'), function (p) {
    var host = p.parentElement, wrap, img;
    if (host.classList.contains('destination-card')) {
      wrap = host;
      wrap.classList.add('credit-host', 'credit-host--card');
    } else {
      img = p.previousElementSibling;
      if (!img || img.tagName !== 'IMG') return;
      wrap = document.createElement('div');
      wrap.className = 'credit-host credit-host--hero';
      img.parentNode.insertBefore(wrap, img);
      wrap.appendChild(img);
    }
    var id = 'credit-pop-' + (++uid);
    var pop = document.createElement('div');
    pop.className = 'credit-pop';
    pop.id = id;
    pop.setAttribute('role', 'group');
    pop.setAttribute('aria-label', 'Photo credit');
    pop.appendChild(p);
    var all = document.createElement('a');
    all.className = 'credit-pop-all';
    all.href = allUrl;
    all.textContent = 'All photo credits';
    pop.appendChild(all);
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'credit-btn';
    btn.setAttribute('aria-label', 'Photo credit');
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-controls', id);
    btn.innerHTML = '<span aria-hidden="true">i</span>';
    wrap.appendChild(btn);
    wrap.appendChild(pop);
    var it = { btn: btn, pop: pop, pinned: false, t: 0 };
    items.push(it);
    function enter(e) { if (e.pointerType && e.pointerType !== 'mouse') return; clearTimeout(it.t); open(it); }
    function leave(e) {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      if (it.pinned) return;
      clearTimeout(it.t);
      it.t = setTimeout(function () { if (!it.pinned) close(it); }, 200);
    }
    [btn, pop].forEach(function (el) {
      el.addEventListener('pointerenter', enter);
      el.addEventListener('pointerleave', leave);
    });
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      if (it.pinned) { close(it); } else { open(it); it.pinned = true; }
    });
    wrap.addEventListener('focusin', function (e) {
      if (it.sup) return;
      if (it.btn.contains(e.target) || it.pop.contains(e.target)) { clearTimeout(it.t); open(it); }
    });
    wrap.addEventListener('focusout', function (e) {
      var n = e.relatedTarget;
      if (n && !it.btn.contains(n) && !it.pop.contains(n)) close(it);
    });
  });
  if (!items.length) return;
  document.addEventListener('pointerdown', function (e) {
    items.forEach(function (it) {
      if (!it.btn.contains(e.target) && !it.pop.contains(e.target)) close(it);
    });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape' && e.key !== 'Esc') return;
    items.forEach(function (it) {
      if (!it.pop.classList.contains('is-open')) return;
      var had = it.btn.contains(document.activeElement) || it.pop.contains(document.activeElement);
      close(it);
      if (had) { it.sup = true; it.btn.focus(); it.sup = false; }
    });
  });
}());
