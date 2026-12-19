(function() {
  "use strict";
  var doc = document, root = doc.documentElement;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduce) root.classList.add("js-motion");
  function $(s, c) {
    return (c || doc).querySelector(s);
  }
  function $$(s, c) {
    return Array.prototype.slice.call((c || doc).querySelectorAll(s));
  }
  var toastEl, toastTimer;
  function toast(msg) {
    if (!toastEl) {
      toastEl = doc.createElement("div");
      toastEl.className = "c-toast";
      toastEl.setAttribute("role", "status");
      toastEl.innerHTML = '<svg viewBox="0 0 20 20" width="18" height="18" fill="none" aria-hidden="true"><path d="m5 10.5 3 3 7-7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg><span></span>';
      doc.body.appendChild(toastEl);
    }
    toastEl.querySelector("span").textContent = msg;
    requestAnimationFrame(function() {
      toastEl.classList.add("is-open");
    });
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function() {
      toastEl.classList.remove("is-open");
    }, 3800);
  }
  $$("[data-flash-toast]").forEach(function(el) {
    var m = el.textContent.trim();
    if (m) setTimeout(function() {
      toast(m);
    }, 400);
  });
  var nav = $(".c-nav");
  if (nav) {
    var onS = function() {
      nav.classList.toggle("is-scrolled", window.scrollY > 4);
    };
    onS();
    window.addEventListener("scroll", onS, {
      passive: true
    });
  }
  var scrim, lastFocus;
  function openSheet(id) {
    var s = doc.getElementById(id);
    if (!s) return;
    if (!scrim) {
      scrim = doc.createElement("div");
      scrim.className = "c-scrim";
      doc.body.appendChild(scrim);
      scrim.addEventListener("click", closeSheets);
    }
    lastFocus = doc.activeElement;
    s.hidden = false;
    s.setAttribute("aria-hidden", "false");
    requestAnimationFrame(function() {
      scrim.classList.add("is-open");
      s.classList.add("is-open");
      var f = s.querySelector("button, a, input");
      if (f) f.focus({
        preventScroll: true
      });
    });
  }
  function closeSheets() {
    $$(".c-sheet.is-open").forEach(function(s) {
      s.classList.remove("is-open");
      s.setAttribute("aria-hidden", "true");
      setTimeout(function() {
        if (!s.classList.contains("is-open")) s.hidden = true;
      }, reduce ? 0 : 340);
    });
    if (scrim) scrim.classList.remove("is-open");
    if (lastFocus && lastFocus.focus) lastFocus.focus({
      preventScroll: true
    });
  }
  window.dnOpenSheet = openSheet;
  window.dnCloseSheets = closeSheets;
  doc.addEventListener("click", function(e) {
    var o = e.target.closest("[data-open-sheet]");
    if (o) {
      e.preventDefault();
      openSheet(o.getAttribute("data-open-sheet"));
      return;
    }
    if (e.target.closest("[data-close-sheet]")) {
      e.preventDefault();
      closeSheets();
    }
  });
  doc.addEventListener("keydown", function(e) {
    if (e.key === "Escape" && $(".c-sheet.is-open")) closeSheets();
  });
  $$("[data-tabs]").forEach(function(box) {
    var btns = $$("[data-tab]", box), scope = box.closest("[data-tabs-scope]") || doc;
    function sel(v) {
      btns.forEach(function(b) {
        b.setAttribute("aria-selected", String(b.getAttribute("data-tab") === v));
      });
      $$("[data-panel]", scope).forEach(function(p) {
        if (p.closest("[data-tabs-scope]") === box.closest("[data-tabs-scope]")) p.hidden = p.getAttribute("data-panel") !== v;
      });
    }
    btns.forEach(function(b) {
      b.addEventListener("click", function() {
        sel(b.getAttribute("data-tab"));
      });
    });
    var init = btns.filter(function(b) {
      return b.getAttribute("aria-selected") === "true";
    })[0] || btns[0];
    if (init) sel(init.getAttribute("data-tab"));
  });
  $$("[data-reveal]").forEach(function(b) {
    b.addEventListener("click", function() {
      var i = doc.getElementById(b.getAttribute("data-reveal"));
      if (!i) return;
      var show = i.type === "password";
      i.type = show ? "text" : "password";
      b.setAttribute("aria-label", show ? "Sembunyikan password" : "Tampilkan password");
      b.setAttribute("aria-pressed", String(show));
    });
  });
  $$("[data-story]").forEach(function(box) {
    var tabs = $$("[data-stage]", box), panels = $$("[data-stage-panel]", box);
    var cur = 0, step = 0, elapsed = 0, last = 0, running = false, done = false, hold = false, visible = false;
    function stepsOf(i) {
      return (panels[i].getAttribute("data-ms") || "1500").split(",").map(Number);
    }
    function render() {
      tabs.forEach(function(t, i) {
        t.setAttribute("aria-selected", String(i === cur));
        t.tabIndex = i === cur ? 0 : -1;
      });
      panels.forEach(function(p, i) {
        var on = i === cur;
        p.hidden = !on;
        if (!on) return;
        $$("[data-at]", p).forEach(function(el) {
          el.classList.toggle("is-on", step >= +el.getAttribute("data-at"));
        });
        $$("[data-only]", p).forEach(function(el) {
          el.classList.toggle("is-on", step === +el.getAttribute("data-only"));
        });
        $$("[data-chip]", p).forEach(function(el) {
          el.setAttribute("aria-current", String(step === +el.getAttribute("data-chip")));
        });
        $$("[data-marks]", p).forEach(function(el) {
          var m = "";
          el.getAttribute("data-marks").split(" ").forEach(function(pair) {
            var kv = pair.split(":");
            if (step >= +kv[0]) m = kv[1];
          });
          if (m) {
            el.setAttribute("data-mark", m);
            el.classList.add("is-on");
          } else {
            el.removeAttribute("data-mark");
            el.classList.remove("is-on");
          }
        });
      });
    }
    function prog() {
      tabs.forEach(function(t, i) {
        var p = 0;
        if (i < cur || i === cur && done) p = 1; else if (i === cur) {
          var ms = stepsOf(i), tot = ms.reduce(function(a, b) {
            return a + b;
          }, 0), el = ms.slice(0, step).reduce(function(a, b) {
            return a + b;
          }, 0) + elapsed;
          p = Math.min(1, el / tot);
        }
        t.style.setProperty("--p", p);
      });
    }
    function go(i, s) {
      cur = i;
      step = s || 0;
      elapsed = 0;
      done = false;
      render();
      prog();
    }
    function finish() {
      var ms = stepsOf(cur);
      step = ms.length - 1;
      done = true;
      running = false;
      render();
      prog();
    }
    function tick(ts) {
      if (!running) return;
      if (!last) last = ts;
      var dt = ts - last;
      last = ts;
      if (!hold && visible && !doc.hidden) {
        elapsed += dt;
        var ms = stepsOf(cur);
        if (elapsed >= ms[step]) {
          elapsed = 0;
          if (step < ms.length - 1) {
            step++;
            render();
          } else if (cur < panels.length - 1) {
            go(cur + 1, 0);
          } else {
            finish();
            return;
          }
        }
        prog();
      }
      requestAnimationFrame(tick);
    }
    function start() {
      if (running || reduce || done) return;
      running = true;
      last = 0;
      requestAnimationFrame(tick);
    }
    tabs.forEach(function(t, i) {
      t.addEventListener("click", function() {
        if (reduce) {
          cur = i;
          finish();
          return;
        }
        go(i, 0);
        if (!running) {
          running = true;
          last = 0;
          requestAnimationFrame(tick);
        }
      });
      t.addEventListener("keydown", function(e) {
        var k = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
        if (!k) return;
        e.preventDefault();
        var n = (i + k + tabs.length) % tabs.length;
        tabs[n].focus();
        tabs[n].click();
      });
    });
    box.addEventListener("pointerenter", function(e) {
      if (e.pointerType === "mouse") hold = true;
    });
    box.addEventListener("pointerleave", function() {
      hold = false;
    });
    box.addEventListener("focusin", function() {
      hold = true;
    });
    box.addEventListener("focusout", function() {
      hold = false;
    });
    if (reduce) {
      finish();
      box.setAttribute("data-reduced", "");
      return;
    }
    go(0, 0);
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function(en) {
        visible = en[0].isIntersecting;
        if (visible) start();
      }, {
        threshold: .35
      }).observe(box);
    } else {
      visible = true;
      start();
    }
  });
  $$("[data-sample-options]").forEach(function(g) {
    var opts = $$('[role="radio"]', g);
    function pick(o, focus) {
      opts.forEach(function(x) {
        var on = x === o;
        x.setAttribute("aria-checked", String(on));
        x.tabIndex = on ? 0 : -1;
      });
      if (focus) o.focus();
    }
    g.addEventListener("click", function(e) {
      var o = e.target.closest('[role="radio"]');
      if (o) pick(o, false);
    });
    g.addEventListener("keydown", function(e) {
      var k = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
      if (!k) return;
      e.preventDefault();
      var i = opts.indexOf(doc.activeElement);
      if (i < 0) i = 0;
      pick(opts[(i + k + opts.length) % opts.length], true);
    });
  });
  $$("[data-review-filter]").forEach(function(seg) {
    var list = $(".review");
    seg.addEventListener("click", function(e) {
      var b = e.target.closest("[data-f]");
      if (!b || !list) return;
      var f = b.getAttribute("data-f"), n = 0;
      $$("[data-f]", seg).forEach(function(x) {
        x.setAttribute("aria-pressed", String(x === b));
      });
      $$("li[data-r]", list).forEach(function(li) {
        var on = f === "all" || li.getAttribute("data-r") === f;
        li.hidden = !on;
        if (on) n++;
      });
      var em = $(".review__empty", list);
      if (em) em.hidden = n > 0;
    });
  });
  function renderMath() {
    if (typeof window.renderMathInElement !== "function") return;
    $$(".math").forEach(function(el) {
      window.renderMathInElement(el, {
        delimiters: [ {
          left: "\\[",
          right: "\\]",
          display: true
        }, {
          left: "\\(",
          right: "\\)",
          display: false
        } ],
        throwOnError: false,
        strict: "ignore",
        trust: function(c) {
          return c.command === "\\htmlClass";
        },
        macros: el.hasAttribute("data-dfrac") ? {
          "\\frac": "\\dfrac"
        } : {}
      });
    });
    root.classList.add("math-ready");
    markScroll();
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(markScroll);
  }
  function markScroll() {
    $$(".katex-display").forEach(function(d) {
      if (d.scrollWidth > d.clientWidth + 1) {
        d.tabIndex = 0;
        d.setAttribute("role", "region");
        d.setAttribute("aria-label", "Rumus panjang, geser untuk melihat semuanya");
      } else {
        d.removeAttribute("tabindex");
        d.removeAttribute("role");
        d.removeAttribute("aria-label");
      }
    });
  }
  window.dnRenderMath = renderMath;
  window.dnMarkScroll = markScroll;
  if (doc.readyState === "complete") renderMath(); else window.addEventListener("load", renderMath);
  var rz;
  window.addEventListener("resize", function() {
    clearTimeout(rz);
    rz = setTimeout(markScroll, 150);
  });
})();