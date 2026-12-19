(function() {
  "use strict";
  var doc = document;
  function $$(s, r) {
    return Array.prototype.slice.call((r || doc).querySelectorAll(s));
  }
  var hashed = location.hash.length > 1 && doc.getElementById(location.hash.slice(1));
  if (hashed && hashed.tagName === "DETAILS") hashed.open = true;
  var chip = doc.querySelector('.v293-account-menu > a[aria-current="page"]');
  if (chip && chip.parentElement.scrollWidth > chip.parentElement.clientWidth) {
    chip.parentElement.scrollLeft = chip.getBoundingClientRect().left - chip.parentElement.getBoundingClientRect().left - 16;
  }
  $$("[data-warm]").forEach(function(box) {
    var qs = $$("[data-q]", box), steps = $$(".ux-steps--warm i", box), done = box.querySelector("[data-done]");
    var right = 0, answered = 0, cur = 0;
    box.classList.add("is-js");
    function show(i) {
      qs.forEach(function(q, k) {
        q.hidden = k !== i;
      });
      steps.forEach(function(s, k) {
        s.className = k < i ? "on" : k === i ? "now" : "";
      });
      cur = i;
    }
    qs.forEach(function(q, i) {
      var fb = q.querySelector("[data-fb]"), verdict = q.querySelector("[data-verdict]"), key = q.getAttribute("data-key");
      fb.hidden = true;
      $$(".ux-opt", q).forEach(function(b) {
        b.addEventListener("click", function() {
          if (q.hasAttribute("data-answered")) return;
          q.setAttribute("data-answered", "");
          var ok = b.getAttribute("data-k") === key;
          answered++;
          if (ok) right++;
          $$(".ux-opt", q).forEach(function(o) {
            o.setAttribute("aria-disabled", "true");
            if (o.getAttribute("data-k") === key) o.classList.add("is-right");
          });
          if (!ok) b.classList.add("is-wrong");
          b.setAttribute("aria-pressed", "true");
          verdict.textContent = ok ? "Tepat. " + right + " dari " + answered + " benar sejauh ini." : "Belum tepat, jawabannya " + key + ".";
          fb.classList.add(ok ? "is-ok" : "is-no");
          fb.hidden = false;
          fb.open = true;
          verdict.setAttribute("tabindex", "-1");
          verdict.focus();
        });
      });
      q.querySelector("[data-next]").addEventListener("click", function() {
        if (i + 1 < qs.length) {
          show(i + 1);
          var h = qs[i + 1].querySelector(".ux-eyebrow");
          if (h) {
            h.setAttribute("tabindex", "-1");
            h.focus();
          }
          return;
        }
        qs.forEach(function(x) {
          x.hidden = true;
        });
        steps.forEach(function(s) {
          s.className = "on";
        });
        done.querySelector("[data-score]").textContent = String(right);
        done.hidden = false;
        done.focus();
        var skip = box.querySelector("[data-skip]");
        if (skip) skip.hidden = true;
      });
    });
    show(0);
  });
  $$("[data-score-card]").forEach(function(box) {
    var data;
    try {
      data = JSON.parse(box.getAttribute("data-score-card"));
    } catch (e) {
      return;
    }
    var canvas = box.querySelector("canvas");
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext("2d"), S = 1080 / 405;
    var THEMES = {
      gelap: {
        bg: "#111318",
        ink: "#FFFFFF",
        acc: "#14B8DD",
        accInk: "#062A35",
        tile: "#1F232B",
        line: null
      },
      biru: {
        bg: "#14B8DD",
        ink: "#062A35",
        acc: "#111318",
        accInk: "#FFFFFF",
        tile: "rgba(255,255,255,.35)",
        line: null
      },
      krem: {
        bg: "#FBFAF7",
        ink: "#111318",
        acc: "#111318",
        accInk: "#FFFFFF",
        tile: "#FFFFFF",
        line: "#E6E3DC"
      }
    };
    function theme() {
      var r = box.querySelector('input[name="story-theme"]:checked');
      return THEMES[r ? r.value : "gelap"];
    }
    function font(w, px, italic) {
      return (italic ? "italic " : "") + w + " " + Math.round(px * S) + 'px "Mona Sans", system-ui, sans-serif';
    }
    function rr(x, y, w, h, r, fill, stroke) {
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(x * S, y * S, w * S, h * S, r * S) : ctx.rect(x * S, y * S, w * S, h * S);
      if (fill) {
        ctx.fillStyle = fill;
        ctx.fill();
      }
      if (stroke) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }
    function text(t, x, y, f, color, alpha, spacing) {
      ctx.font = f;
      ctx.fillStyle = color;
      ctx.globalAlpha = alpha == null ? 1 : alpha;
      if ("letterSpacing" in ctx) ctx.letterSpacing = (spacing || 0) + "px";
      ctx.fillText(t, x * S, y * S);
      ctx.globalAlpha = 1;
      if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
    }
    function fit(t, f, maxW) {
      ctx.font = f;
      var s = String(t);
      while (s.length > 4 && ctx.measureText(s).width > maxW * S) s = s.slice(0, -2);
      return s === String(t) ? s : s + "…";
    }
    function draw() {
      var T = theme();
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = T.bg;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.textBaseline = "alphabetic";
      ctx.fillStyle = T.ink;
      ctx.beginPath();
      ctx.arc(33 * S, 46 * S, 4 * S, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = T.ink;
      ctx.lineWidth = 1.4 * S;
      [ 43, 53 ].forEach(function(cx) {
        ctx.beginPath();
        ctx.arc(cx * S, 46 * S, 3.4 * S, 0, Math.PI * 2);
        ctx.stroke();
      });
      text("Dinasera", 64, 52, font(800, 17), T.ink);
      ctx.font = font(800, 13);
      var pw = ctx.measureText(data.dest).width / S + 24;
      rr(377 - pw, 32, pw, 30, 15, T.acc);
      text(data.dest, 377 - pw + 12, 52, font(800, 13), T.accInk);
      text(fit(data.kicker, font(800, 15), 340), 28, 130, font(800, 15), T.ink, .75, 2.5 * S);
      text(String(data.score), 22, 290, font(900, 168), T.ink, 1, -3 * S);
      text(data.line1, 28, 336, font(800, 26), T.ink);
      text(data.line2, 28, 366, font(500, 26, true), T.ink);
      var tiles = [];
      if (data.delta !== null && data.delta > 0) tiles.push([ "KENAIKAN SKOR", "+" + data.delta ]);
      if (data.streak > 1) tiles.push([ "LATIHAN BERUNTUN", data.streak + " hari" ]);
      var y = 404;
      tiles.slice(0, 2).forEach(function(t, i) {
        var w = tiles.length > 1 ? 169.5 : 349, x = 28 + i * 179.5;
        rr(x, y, w, 78, 16, T.tile, T.line);
        text(t[0], x + 14, y + 26, font(800, 12), T.ink, .7, 1.5 * S);
        text(t[1], x + 14, y + 62, font(900, 30), T.ink);
      });
      if (tiles.length) y += 88;
      if (data.best) {
        rr(28, y, 349, 70, 16, T.tile, T.line);
        text("PALING JAGO", 42, y + 26, font(800, 12), T.ink, .7, 1.5 * S);
        text(fit(data.best, font(800, 20), 320), 42, y + 54, font(800, 20), T.ink);
      }
      rr(28, 620, 349, 72, 18, T.acc);
      text(data.cta, 46, 650, font(800, 14), T.accInk);
      text(fit(data.url, font(500, 13), 280), 46, 672, font(500, 13), T.accInk, .8);
      ctx.strokeStyle = T.accInk;
      ctx.lineWidth = 2.4 * S;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(338 * S, 656 * S);
      ctx.lineTo(356 * S, 656 * S);
      ctx.moveTo(350 * S, 650 * S);
      ctx.lineTo(356 * S, 656 * S);
      ctx.lineTo(350 * S, 662 * S);
      ctx.stroke();
    }
    var ready = null;
    function fontsReady() {
      if (!ready) ready = doc.fonts && doc.fonts.load ? Promise.all([ doc.fonts.load('900 64px "Mona Sans"'), doc.fonts.load('italic 500 26px "Mona Sans"') ]).catch(function() {}) : Promise.resolve();
      return ready;
    }
    function render() {
      fontsReady().then(draw);
    }
    box.addEventListener("toggle", function() {
      if (box.open) render();
    });
    $$('input[name="story-theme"]', box).forEach(function(r) {
      r.addEventListener("change", render);
    });
    $$("[data-story-open]").forEach(function(a) {
      a.addEventListener("click", function(e) {
        e.preventDefault();
        box.open = true;
        render();
        box.scrollIntoView({
          block: "start"
        });
        var s = box.querySelector("summary");
        if (s) s.focus({
          preventScroll: true
        });
      });
    });
    function blob(cb) {
      canvas.toBlob(function(b) {
        if (b) cb(b);
      }, "image/png");
    }
    var dl = box.querySelector("[data-story-download]");
    if (dl) dl.addEventListener("click", function(e) {
      e.preventDefault();
      fontsReady().then(function() {
        draw();
        blob(function(b) {
          var u = URL.createObjectURL(b), a = doc.createElement("a");
          a.href = u;
          a.download = "dinasera-skor.png";
          doc.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(function() {
            URL.revokeObjectURL(u);
          }, 4e3);
        });
      });
    });
    var sh = box.querySelector("[data-story-share]");
    if (sh) sh.addEventListener("click", function() {
      fontsReady().then(function() {
        draw();
        blob(function(b) {
          var file = typeof File === "function" ? new File([ b ], "dinasera-skor.png", {
            type: "image/png"
          }) : null;
          if (file && navigator.canShare && navigator.canShare({
            files: [ file ]
          })) {
            navigator.share({
              files: [ file ],
              title: "Skor tryout Dinasera"
            }).catch(function() {});
          } else if (dl) dl.click();
        });
      });
    });
    if (box.open || location.hash === "#story") {
      box.open = true;
      render();
    }
  });
  var reg = doc.body.getAttribute("data-page") === "register" ? doc.querySelector("form.auth__form") : null;
  if (reg) {
    var email = reg.querySelector('input[name="email"]'), pw = reg.querySelector('input[name="password"]'), csrf = reg.querySelector('input[name="csrf"]');
    var endpoint = location.pathname.replace(/register\.php.*$/, "") + "ajax/register-check.php";
    function note(input, id) {
      var el = doc.getElementById(id);
      if (!el) {
        el = doc.createElement("span");
        el.id = id;
        el.className = "ux-inline";
        el.setAttribute("aria-live", "polite");
        (input.closest(".c-input-wrap") || input).insertAdjacentElement("afterend", el);
        input.setAttribute("aria-describedby", ((input.getAttribute("aria-describedby") || "") + " " + id).trim());
      }
      return el;
    }
    if (email && csrf && window.fetch) {
      var timer = null, lastSent = "";
      var check = function() {
        var v = email.value.trim().toLowerCase(), out = note(email, "email-inline");
        if (v === "" || v === lastSent) return;
        if (!email.checkValidity()) {
          out.textContent = "Format email belum benar.";
          out.dataset.kind = "no";
          return;
        }
        lastSent = v;
        var body = new FormData;
        body.append("csrf", csrf.value);
        body.append("email", v);
        fetch(endpoint, {
          method: "POST",
          body: body,
          credentials: "same-origin"
        }).then(function(r) {
          return r.json();
        }).then(function(j) {
          if (email.value.trim().toLowerCase() !== v || !j || !j.ok) {
            out.textContent = "";
            out.dataset.kind = "";
            return;
          }
          if (j.status === "taken") {
            out.innerHTML = 'Email ini sudah terdaftar. <a href="' + location.pathname.replace(/register\.php.*$/, "") + 'login.php">Masuk saja</a>.';
            out.dataset.kind = "no";
            email.setAttribute("aria-invalid", "true");
          } else if (j.status === "available") {
            out.textContent = "Bisa dipakai.";
            out.dataset.kind = "ok";
            email.removeAttribute("aria-invalid");
          } else {
            out.textContent = "Format email belum benar.";
            out.dataset.kind = "no";
          }
        }).catch(function() {
          out.textContent = "";
        });
      };
      email.addEventListener("input", function() {
        clearTimeout(timer);
        lastSent = lastSent === email.value.trim().toLowerCase() ? lastSent : "";
        timer = setTimeout(check, 700);
      });
      email.addEventListener("blur", check);
    }
    if (pw && !reg.querySelector("[data-pw-meter]")) {
      var meter = doc.createElement("span");
      meter.className = "ux-meter";
      meter.setAttribute("aria-hidden", "true");
      meter.innerHTML = "<i></i><i></i><i></i><i></i>";
      (pw.closest(".c-input-wrap") || pw).insertAdjacentElement("afterend", meter);
      pw.addEventListener("input", function() {
        var v = pw.value, out = note(pw, "pw-inline"), s = 0;
        if (v.length >= 8) s++;
        if (v.length >= 12) s++;
        if (/[a-z]/.test(v) && /[A-Z0-9]/.test(v)) s++;
        if (/[^A-Za-z0-9]/.test(v) && v.length >= 8) s++;
        meter.setAttribute("data-s", v ? String(Math.max(1, s)) : "0");
        out.dataset.kind = v.length < 8 ? "no" : s >= 3 ? "ok" : "";
        out.textContent = v === "" ? "" : v.length < 8 ? "Minimal 8 karakter, kurang " + (8 - v.length) + " lagi." : s <= 2 ? "Cukup. Tambah angka atau simbol biar lebih aman." : s === 3 ? "Sudah kuat. Tambah satu simbol biar makin aman." : "Kuat.";
      });
    }
  }
  var prof = doc.body.getAttribute("data-page") === "v293-profil" ? doc.querySelector("form.v293-account-form") : null;
  var accessPill = prof ? doc.querySelector(".v293-account-head > .c-btn") : null;
  if (accessPill && /akses aktif/.test(accessPill.textContent)) accessPill.classList.add("ux-pill-ok");
  if (prof) {
    var parts = [ [ "nama", "nama" ], [ "phone", "nomor WhatsApp" ], [ "school_name", "asal sekolah" ], [ "city", "kota" ], [ "foto", "foto" ] ];
    var hadPhoto = !!doc.querySelector(".v293-profile-avatar img");
    var field = function(n) {
      return prof.querySelector('[name="' + n + '"]');
    };
    var pm = doc.createElement("div");
    pm.className = "ux-pmeter";
    pm.innerHTML = '<p class="ux-pmeter__row"><b data-pm-text></b><a href="#" data-pm-next></a></p><span class="ux-pmeter__bar" aria-hidden="true"><i></i></span>';
    pm.setAttribute("role", "status");
    prof.insertBefore(pm, prof.firstElementChild ? prof.firstElementChild.nextSibling : null);
    var bar = doc.createElement("div");
    bar.className = "ux-savebar";
    bar.hidden = true;
    bar.innerHTML = '<span data-sb-text aria-live="polite"></span><button type="button" class="c-btn c-btn--secondary" data-sb-cancel>Batal</button>';
    var submit = prof.querySelector('button[type="submit"]');
    if (!submit) {
      submit = doc.createElement("button");
      submit.type = "submit";
      submit.className = "c-btn c-btn--primary";
      submit.textContent = "Simpan";
    }
    var holder = submit.parentElement;
    bar.appendChild(submit);
    var onlyActions = holder && holder !== prof && Array.prototype.every.call(holder.childNodes, function(n) {
      return n.nodeType === 1 ? n.matches("a.c-btn, button") : n.nodeType !== 3 || n.textContent.trim() === "";
    });
    if (onlyActions) holder.hidden = true;
    prof.appendChild(bar);
    var initial = {};
    $$("input[name], select[name], textarea[name]", prof).forEach(function(el) {
      if (el.type === "hidden" || el.type === "file" || el.type === "submit") return;
      initial[el.name] = el.type === "checkbox" || el.type === "radio" ? el.checked : el.value;
    });
    var update = function() {
      var missing = [], done = 0;
      parts.forEach(function(p) {
        var el = field(p[0]);
        var ok = p[0] === "foto" ? hadPhoto || !!(el && el.files && el.files.length) : !!(el && el.value.trim() !== "");
        if (!el && p[0] !== "foto") ok = true;
        if (ok) done++; else missing.push(p);
      });
      pm.querySelector("[data-pm-text]").textContent = "Profil " + done + " dari " + parts.length + " lengkap";
      pm.querySelector(".ux-pmeter__bar i").style.setProperty("--v", Math.round(100 * done / parts.length) + "%");
      var next = pm.querySelector("[data-pm-next]");
      next.hidden = !missing.length;
      if (missing.length) {
        next.textContent = "Tambah " + missing[0][1];
        next.setAttribute("data-target", missing[0][0]);
      }
      var changed = 0;
      Object.keys(initial).forEach(function(n) {
        var el = field(n);
        if (!el) return;
        var v = el.type === "checkbox" || el.type === "radio" ? el.checked : el.value;
        if (v !== initial[n]) changed++;
      });
      var f = field("foto");
      if (f && f.files && f.files.length) changed++;
      bar.hidden = changed === 0;
      bar.querySelector("[data-sb-text]").textContent = changed === 1 ? "1 perubahan belum disimpan" : changed + " perubahan belum disimpan";
    };
    pm.querySelector("[data-pm-next]").addEventListener("click", function(e) {
      e.preventDefault();
      var el = field(this.getAttribute("data-target") || "");
      if (el) {
        el.scrollIntoView({
          block: "center"
        });
        el.focus();
      }
    });
    bar.querySelector("[data-sb-cancel]").addEventListener("click", function() {
      Object.keys(initial).forEach(function(n) {
        var el = field(n);
        if (!el) return;
        if (el.type === "checkbox" || el.type === "radio") el.checked = initial[n]; else el.value = initial[n];
      });
      var f = field("foto");
      if (f) {
        f.value = "";
        f.dispatchEvent(new Event("change", {
          bubbles: true
        }));
      }
      update();
    });
    prof.addEventListener("input", update);
    prof.addEventListener("change", update);
    update();
  }
})();