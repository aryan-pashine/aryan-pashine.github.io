(function () {
  "use strict";

  var root = document.documentElement;
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Theme toggle ---------- */
  var themeToggle = document.getElementById('themeToggle');
  var themeMeta = document.querySelector('meta[name="theme-color"]');

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    if (themeToggle) themeToggle.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
    if (themeMeta) themeMeta.setAttribute('content', theme === 'dark' ? '#15110E' : '#F4EEE1');
  }

  applyTheme(root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try { localStorage.setItem('theme', next); } catch (e) {}
    });
  }

  /* ---------- Scroll-spy for the dock ---------- */
  var dockLinks = document.querySelectorAll('a.dock-link');
  var sections = document.querySelectorAll('main section[id]');

  if ('IntersectionObserver' in window && sections.length) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var id = entry.target.getAttribute('id');
        dockLinks.forEach(function (link) {
          link.classList.toggle('is-active', link.getAttribute('href') === '#' + id);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });

    sections.forEach(function (section) { spy.observe(section); });
  }

  /* ---------- Reveal on scroll ---------- */
  var revealEls = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && revealEls.length) {
    var revealObserver = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in-view'); });
  }

  /* ---------- Role durations ---------- */
  function formatMonths(total) {
    var years = Math.floor(total / 12);
    var months = total % 12;
    var parts = [];
    if (years) parts.push(years + (years === 1 ? ' yr' : ' yrs'));
    if (months) parts.push(months + (months === 1 ? ' mo' : ' mos'));
    return parts.length ? parts.join(' ') : '1 mo';
  }

  document.querySelectorAll('[data-duration]').forEach(function (el) {
    var start = (el.getAttribute('data-start') || '').split('-');
    var endAttr = el.getAttribute('data-end');
    var end = endAttr ? endAttr.split('-') : null;
    var now = new Date();
    var sy = parseInt(start[0], 10);
    var sm = parseInt(start[1], 10);
    var ey = end ? parseInt(end[0], 10) : now.getFullYear();
    var em = end ? parseInt(end[1], 10) : now.getMonth() + 1;
    if (isNaN(sy) || isNaN(sm) || isNaN(ey) || isNaN(em)) return;
    var months = (ey - sy) * 12 + (em - sm);
    if (months > 0) el.textContent = formatMonths(months);
  });

  /* ---------- Animated stat counters ---------- */
  var counters = document.querySelectorAll('.stat .num');

  function animateCounter(el) {
    var target = parseInt(el.getAttribute('data-count'), 10) || 0;
    var suffix = el.getAttribute('data-suffix') || '';
    var duration = 1200;
    var startTime = null;
    el.classList.add('is-popping');

    function step(timestamp) {
      if (!startTime) startTime = timestamp;
      var progress = Math.min((timestamp - startTime) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(eased * target) + suffix;
      if (progress < 1) window.requestAnimationFrame(step);
      else el.textContent = target + suffix;
    }
    window.requestAnimationFrame(step);
  }

  if ('IntersectionObserver' in window && counters.length && !reduceMotion) {
    var counterObserver = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.6 });

    counters.forEach(function (el) { counterObserver.observe(el); });
  }

  /* ---------- Portrait skeleton: fade the photo in once it has loaded ---------- */
  var portraitFrame = document.querySelector('.portrait-frame');
  var portraitImg = portraitFrame && portraitFrame.querySelector('img');
  if (portraitFrame && portraitImg) {
    var markLoaded = function () { portraitFrame.classList.add('is-loaded'); };
    if (portraitImg.complete && portraitImg.naturalWidth) markLoaded();
    else {
      portraitImg.addEventListener('load', markLoaded);
      portraitImg.addEventListener('error', markLoaded);
    }
  }

  /* ---------- Marquee: duplicate the group so the loop is seamless ---------- */
  var marqueeTrack = document.querySelector('.marquee-track');
  if (marqueeTrack && marqueeTrack.firstElementChild && !reduceMotion) {
    marqueeTrack.appendChild(marqueeTrack.firstElementChild.cloneNode(true));
  }

  /* ---------- Pointer effects (fine pointers only): 3D tilt and edge glow ---------- */
  var finePointer = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (finePointer) {
    document.querySelectorAll('[data-spot]').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var rect = el.getBoundingClientRect();
        el.style.setProperty('--mx', (e.clientX - rect.left) + 'px');
        el.style.setProperty('--my', (e.clientY - rect.top) + 'px');
      });
    });

    if (!reduceMotion) {
      document.querySelectorAll('[data-tilt]').forEach(function (el) {
        var max = el.classList.contains('work-card') ? 3 : 6;
        el.addEventListener('pointermove', function (e) {
          var rect = el.getBoundingClientRect();
          var px = (e.clientX - rect.left) / rect.width - 0.5;
          var py = (e.clientY - rect.top) / rect.height - 0.5;
          el.classList.add('is-tilting');
          el.style.setProperty('--ry', (px * max * 2).toFixed(2) + 'deg');
          el.style.setProperty('--rx', (-py * max * 2).toFixed(2) + 'deg');
        });
        el.addEventListener('pointerleave', function () {
          el.classList.remove('is-tilting');
          el.style.setProperty('--rx', '0deg');
          el.style.setProperty('--ry', '0deg');
        });
      });
    }
  }

  /* ---------- Skills globe ---------- */
  var globe = document.getElementById('globe');
  var skillCards = document.querySelectorAll('.skill-card');

  if (globe && skillCards.length) {
    var byGroup = [];
    skillCards.forEach(function (card) {
      var group = card.getAttribute('data-group');
      var list = [];
      card.querySelectorAll('.skill-words li').forEach(function (li) {
        list.push({ text: li.getAttribute('data-short') || li.textContent.trim(), group: group });
      });
      byGroup.push(list);
    });

    // Interleave groups so neighbouring words on the sphere come from different groups.
    var ordered = [];
    var longest = Math.max.apply(null, byGroup.map(function (l) { return l.length; }));
    for (var i = 0; i < longest; i++) {
      byGroup.forEach(function (list) { if (list[i]) ordered.push(list[i]); });
    }

    var words = [];
    var total = ordered.length;
    var golden = Math.PI * (3 - Math.sqrt(5));

    ordered.forEach(function (item, index) {
      var y = total > 1 ? 1 - (index / (total - 1)) * 2 : 0;
      var r = Math.sqrt(Math.max(0, 1 - y * y));
      var theta = golden * index;
      var el = document.createElement('span');
      el.className = 'gw';
      el.setAttribute('data-group', item.group);
      el.textContent = item.text;
      globe.appendChild(el);
      words.push({ el: el, group: item.group, x: Math.cos(theta) * r, y: y, z: Math.sin(theta) * r });
    });

    var rotX = -0.3;
    var rotY = 0;
    var spin = 0;
    var autoSpeed = reduceMotion ? 0 : 0.004;
    var dragging = false;
    var hovering = false;
    var inView = true;
    var radius = 0;
    var lastX = 0;
    var lastY = 0;

    var measure = function () { radius = globe.clientWidth / 2 * 0.8; };

    var render = function () {
      var cx = Math.cos(rotX);
      var sx = Math.sin(rotX);
      var cy = Math.cos(rotY);
      var sy = Math.sin(rotY);
      words.forEach(function (w) {
        var x1 = w.x * cy + w.z * sy;
        var z1 = -w.x * sy + w.z * cy;
        var y2 = w.y * cx - z1 * sx;
        var z2 = w.y * sx + z1 * cx;
        var depth = (z2 + 1) / 2;
        var scale = 0.62 + 0.5 * depth;
        w.el.style.transform = 'translate(-50%, -50%) translate3d(' + (x1 * radius).toFixed(1) + 'px,' + (y2 * radius).toFixed(1) + 'px,0) scale(' + scale.toFixed(3) + ')';
        w.el.style.setProperty('--o', (0.3 + 0.7 * depth).toFixed(3));
        w.el.style.zIndex = String(Math.round(depth * 100));
      });
    };

    var tick = function () {
      if (inView && !document.hidden) {
        var moving = dragging ? false : (!hovering && autoSpeed > 0) || Math.abs(spin) > 0.0003;
        if (moving) {
          rotY += (hovering ? 0 : autoSpeed) + spin;
          spin *= 0.94;
          render();
        }
      }
      window.requestAnimationFrame(tick);
    };

    measure();
    render();
    window.requestAnimationFrame(tick);

    if ('ResizeObserver' in window) {
      new ResizeObserver(function () { measure(); render(); }).observe(globe);
    } else {
      window.addEventListener('resize', function () { measure(); render(); });
    }

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        inView = entries[0].isIntersecting;
      }).observe(globe);
    }

    globe.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') hovering = true; });
    globe.addEventListener('pointerleave', function () { hovering = false; });

    globe.addEventListener('pointerdown', function (e) {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      spin = 0;
      globe.classList.add('is-dragging');
      try { globe.setPointerCapture(e.pointerId); } catch (err) {}
    });

    globe.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var dx = e.clientX - lastX;
      var dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      rotY += dx * 0.008;
      rotX = Math.max(-1.1, Math.min(1.1, rotX - dy * 0.008));
      spin = dx * 0.002;
      render();
    });

    var endDrag = function () {
      dragging = false;
      globe.classList.remove('is-dragging');
    };
    globe.addEventListener('pointerup', endDrag);
    globe.addEventListener('pointercancel', endDrag);

    /* Group highlight: hover or focus lights a group, click pins it */
    var pinned = null;
    var hoveredGroup = null;

    var setActive = function () {
      var active = hoveredGroup || pinned;
      words.forEach(function (w) {
        w.el.classList.toggle('is-lit', !!active && w.group === active);
        w.el.classList.toggle('is-dim', !!active && w.group !== active);
      });
      skillCards.forEach(function (card) {
        card.classList.toggle('is-lit', !!active && card.getAttribute('data-group') === active);
      });
    };

    skillCards.forEach(function (card) {
      var group = card.getAttribute('data-group');
      var head = card.querySelector('.skill-head');

      card.addEventListener('mouseenter', function () { hoveredGroup = group; setActive(); });
      card.addEventListener('mouseleave', function () { hoveredGroup = null; setActive(); });
      card.addEventListener('focusin', function () { hoveredGroup = group; setActive(); });
      card.addEventListener('focusout', function () { hoveredGroup = null; setActive(); });

      if (head) {
        head.addEventListener('click', function () {
          pinned = pinned === group ? null : group;
          skillCards.forEach(function (c) {
            var h = c.querySelector('.skill-head');
            if (h) h.setAttribute('aria-pressed', c.getAttribute('data-group') === pinned ? 'true' : 'false');
          });
          setActive();
        });
      }
    });
  }

  /* ---------- Copy-to-clipboard fallback for mailto:/tel: links ----------
     Clicking does nothing visible if the visitor has no default mail or phone app. */
  var toastTimer = null;
  function showToast(message) {
    var toast = document.getElementById('copyToast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'copyToast';
      toast.className = 'copy-toast';
      toast.setAttribute('role', 'status');
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove('visible');
    }, 2200);
  }

  function legacyCopy(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (e) {
      return false;
    }
  }

  var copyableLinks = document.querySelectorAll('a[href^="mailto:"], a[href^="tel:"]');
  copyableLinks.forEach(function (link) {
    link.addEventListener('click', function () {
      var isMail = link.href.indexOf('mailto:') === 0;
      var value = isMail
        ? decodeURIComponent(link.href.replace('mailto:', ''))
        : link.href.replace('tel:', '');
      var label = isMail ? 'Email' : 'Phone number';

      var canUseClipboard = navigator.clipboard && navigator.clipboard.writeText && window.isSecureContext;
      var attempt = canUseClipboard ? navigator.clipboard.writeText(value) : Promise.reject();

      attempt.then(function () {
        showToast(label + ' copied to clipboard: ' + value);
      }).catch(function () {
        var copied = legacyCopy(value);
        showToast(copied ? (label + ' copied to clipboard: ' + value) : (label + ': ' + value));
      });
    });
  });
})();
