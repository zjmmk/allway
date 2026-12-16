/* =========================================================
   曜金之夜 · H5 电子邀请函
   交互：开启页 / 逐屏浮现 / 倒计时 / 金色星尘 /
         Web Audio 环境音乐 / 回执表单 / 复制与分享
   ========================================================= */

(function () {
  "use strict";

  var doc = document;
  var body = doc.body;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var isFile = window.location.protocol === "file:";
  var previewMode = /[?&]preview=1(?:&|$)/.test(window.location.search);

  /* ---------------- 开启页 ---------------- */

  var gate = doc.getElementById("gate");
  var openBtn = doc.getElementById("openBtn");
  var coverTitle = doc.querySelector(".cover-title");
  var opened = false;

  if ("scrollRestoration" in window.history) {
    window.history.scrollRestoration = "manual";
  }
  window.scrollTo(0, 0);

  function openInvitation() {
    if (opened) return;
    opened = true;

    body.classList.remove("locked");
    body.classList.add("gate-open");
    gate.setAttribute("aria-hidden", "true");

    window.setTimeout(function () {
      body.classList.add("ready");
    }, 180);

    window.setTimeout(function () {
      gate.setAttribute("inert", "");
      gate.style.display = "none";
      if (coverTitle) {
        try {
          coverTitle.focus({ preventScroll: true });
        } catch (err) {
          coverTitle.focus();
        }
      }
    }, 1100);

    if (!previewMode) startAmbience();
    initDust();
    refreshDots();
  }

  if (previewMode) {
    window.setTimeout(openInvitation, 80);

    if (window.location.hash) {
      window.setTimeout(function () {
        var targetSection = doc.querySelector(window.location.hash);
        if (targetSection) targetSection.scrollIntoView({ behavior: "auto", block: "start" });
      }, 1350);
    }
  }

  if (openBtn) {
    openBtn.addEventListener("click", openInvitation);
    window.setTimeout(function () {
      openBtn.focus({ preventScroll: true });
    }, 400);
  }

  /* ---------------- 逐屏浮现 & 页码 ---------------- */

  var sections = Array.prototype.slice.call(doc.querySelectorAll("main .screen"));
  var dots = Array.prototype.slice.call(doc.querySelectorAll(".page-dots button"));
  var revealScreens = sections.filter(function (el) {
    return !el.classList.contains("cover");
  });

  if ("IntersectionObserver" in window && !reduceMotion) {
    var screenObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-active");
            screenObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -6% 0px" }
    );

    revealScreens.forEach(function (el) {
      screenObserver.observe(el);
    });
  } else {
    revealScreens.forEach(function (el) {
      el.classList.add("is-active");
    });
  }

  var dotTick = false;

  function refreshDots() {
    if (!sections.length || !dots.length) return;

    var marker = window.innerHeight * 0.38;
    var index = 0;

    sections.forEach(function (sec, i) {
      if (sec.getBoundingClientRect().top <= marker) index = i;
    });

    if (window.innerHeight + window.scrollY >= doc.documentElement.scrollHeight - 4) {
      index = sections.length - 1;
    }

    dots.forEach(function (dot, i) {
      dot.classList.toggle("active", i === index);
    });
  }

  window.addEventListener(
    "scroll",
    function () {
      if (dotTick) return;
      dotTick = true;
      window.requestAnimationFrame(function () {
        dotTick = false;
        refreshDots();
      });
    },
    { passive: true }
  );

  window.addEventListener("resize", refreshDots);

  function goToSection(target) {
    if (!target) return;

    var smooth = !reduceMotion;
    var root = doc.documentElement;

    if (smooth) {
      root.style.scrollSnapType = "none";
      window.setTimeout(function () {
        root.style.scrollSnapType = "";
      }, 950);
    }

    target.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "start" });

    var idx = sections.indexOf(target);
    dots.forEach(function (dot, i) {
      dot.classList.toggle("active", i === idx);
    });
  }

  dots.forEach(function (dot) {
    dot.addEventListener("click", function () {
      goToSection(doc.querySelector(dot.getAttribute("data-target")));
    });
  });

  var scrollCue = doc.querySelector(".scroll-cue");
  if (scrollCue) {
    scrollCue.addEventListener("click", function (event) {
      event.preventDefault();
      goToSection(doc.getElementById("invitation"));
    });
  }

  refreshDots();

  /* ---------------- 倒计时 ---------------- */

  var countdown = doc.querySelector(".cover-countdown");

  if (countdown) {
    var target = new Date(countdown.getAttribute("data-target") || "2027-01-17T18:00:00+08:00").getTime();
    var fields = {
      d: countdown.querySelector('[data-cd="d"]'),
      h: countdown.querySelector('[data-cd="h"]'),
      m: countdown.querySelector('[data-cd="m"]'),
      s: countdown.querySelector('[data-cd="s"]')
    };
    var over = false;

    var pad = function (n) {
      return String(n).padStart(2, "0");
    };

    var tick = function () {
      if (over) return;
      var diff = target - Date.now();

      if (!isFinite(diff) || diff <= 0) {
        over = true;
        countdown.classList.add("is-over");
        countdown.innerHTML = '<p class="countdown-over">盛典已启幕 · 感谢同行</p>';
        return;
      }

      var d = Math.floor(diff / 86400000);
      var h = Math.floor((diff % 86400000) / 3600000);
      var m = Math.floor((diff % 3600000) / 60000);
      var s = Math.floor((diff % 60000) / 1000);

      if (fields.d) fields.d.textContent = pad(d);
      if (fields.h) fields.h.textContent = pad(h);
      if (fields.m) fields.m.textContent = pad(m);
      if (fields.s) fields.s.textContent = pad(s);
    };

    tick();
    window.setInterval(tick, 1000);
  }

  /* ---------------- 金色星尘 ---------------- */

  var dustStarted = false;

  function initDust() {
    if (dustStarted) return;
    dustStarted = true;

    var canvas = doc.getElementById("dust");
    if (!canvas) return;

    var ctx = canvas.getContext("2d");
    if (!ctx) return;

    var cover = doc.getElementById("top");
    var w = 0;
    var h = 0;
    var dpr = 1;
    var parts = [];
    var raf = 0;
    var visible = true;

    function seed() {
      var count = Math.max(26, Math.min(72, Math.round((w * h) / 9500)));
      parts = [];

      for (var i = 0; i < count; i++) {
        parts.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: Math.random() * 1.5 + 0.4,
          vx: (Math.random() - 0.5) * 0.12,
          vy: -(Math.random() * 0.24 + 0.05),
          phase: Math.random() * Math.PI * 2,
          speed: Math.random() * 0.018 + 0.005
        });
      }
    }

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      var rect = canvas.getBoundingClientRect();
      w = rect.width;
      h = rect.height;

      if (!w || !h) return;

      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
    }

    function paint(animate) {
      ctx.clearRect(0, 0, w, h);

      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        p.phase += p.speed;
        var alpha = 0.16 + ((Math.sin(p.phase) + 1) / 2) * 0.55;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(230, 199, 124, " + alpha.toFixed(3) + ")";
        ctx.fill();

        if (animate) {
          p.x += p.vx;
          p.y += p.vy;

          if (p.y < -4) {
            p.y = h + 4;
            p.x = Math.random() * w;
          }
          if (p.x < -4) p.x = w + 4;
          if (p.x > w + 4) p.x = -4;
        }
      }
    }

    function loop() {
      raf = 0;
      if (!visible || doc.hidden) return;
      paint(true);
      raf = window.requestAnimationFrame(loop);
    }

    function start() {
      if (reduceMotion || raf || !visible || doc.hidden) return;
      raf = window.requestAnimationFrame(loop);
    }

    resize();

    if (reduceMotion) {
      paint(false);
    } else {
      paint(true);
      start();
    }

    window.addEventListener("resize", function () {
      if (raf) {
        window.cancelAnimationFrame(raf);
        raf = 0;
      }
      resize();
      if (reduceMotion) paint(false);
      else start();
    });

    doc.addEventListener("visibilitychange", function () {
      if (doc.hidden) {
        if (raf) {
          window.cancelAnimationFrame(raf);
          raf = 0;
        }
      } else if (!reduceMotion) {
        start();
      }
    });

    if ("IntersectionObserver" in window && cover) {
      new IntersectionObserver(
        function (entries) {
          visible = entries[0].isIntersecting;
          if (!visible && raf) {
            window.cancelAnimationFrame(raf);
            raf = 0;
          } else if (visible) {
            start();
          }
        },
        { threshold: 0 }
      ).observe(cover);
    }
  }

  /* ---------------- 环境音乐（Web Audio，无外部音频文件） ---------------- */

  function Ambience() {
    this.ctx = null;
    this.master = null;
    this.delay = null;
    this.on = false;
    this.timer = null;
  }

  Ambience.prototype.build = function () {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;

    var ctx = new AC();
    this.ctx = ctx;

    var master = ctx.createGain();
    master.gain.value = 0.0001;
    master.connect(ctx.destination);
    this.master = master;

    var delay = ctx.createDelay(1.2);
    delay.delayTime.value = 0.46;
    this.delay = delay;

    var feedback = ctx.createGain();
    feedback.gain.value = 0.32;
    delay.connect(feedback);
    feedback.connect(delay);

    var wet = ctx.createGain();
    wet.gain.value = 0.22;
    delay.connect(wet);
    wet.connect(master);

    var pad = ctx.createGain();
    pad.gain.value = 0.055;

    var lowpass = ctx.createBiquadFilter();
    lowpass.type = "lowpass";
    lowpass.frequency.value = 820;
    lowpass.Q.value = 0.6;

    pad.connect(lowpass);
    lowpass.connect(master);

    var send = ctx.createGain();
    send.gain.value = 0.35;
    lowpass.connect(send);
    send.connect(delay);

    [110, 164.81, 220, 277.18].forEach(function (freq, i) {
      var osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.value = freq;
      osc.detune.value = i % 2 ? 5 : -5;

      var gain = ctx.createGain();
      gain.gain.value = i === 0 ? 0.5 : 0.26;

      osc.connect(gain);
      gain.connect(pad);
      osc.start();

      var lfo = ctx.createOscillator();
      lfo.frequency.value = 0.045 + i * 0.011;

      var lfoGain = ctx.createGain();
      lfoGain.gain.value = gain.gain.value * 0.45;

      lfo.connect(lfoGain);
      lfoGain.connect(gain.gain);
      lfo.start();
    });

    var self = this;
    this.timer = window.setInterval(function () {
      self.bell();
    }, 5600);

    return true;
  };

  Ambience.prototype.bell = function () {
    if (!this.on || !this.ctx || this.ctx.state !== "running") return;

    var ctx = this.ctx;
    var t = ctx.currentTime + 0.02;
    var scale = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
    var freq = scale[Math.floor(Math.random() * scale.length)];

    var osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.value = freq;

    var gain = ctx.createGain();
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(0.1, t + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 3.4);

    osc.connect(gain);
    gain.connect(this.master);
    gain.connect(this.delay);
    osc.start(t);
    osc.stop(t + 3.5);
  };

  Ambience.prototype.start = function () {
    var self = this;

    if (!this.ctx && !this.build()) {
      return Promise.resolve(false);
    }

    var resume = this.ctx.resume ? this.ctx.resume() : Promise.resolve();

    return resume
      .catch(function () {})
      .then(function () {
        self.on = true;

        var gain = self.master.gain;
        var t = self.ctx.currentTime;
        gain.cancelScheduledValues(t);
        gain.setValueAtTime(Math.max(gain.value, 0.0001), t);
        gain.exponentialRampToValueAtTime(0.16, t + 1.6);

        window.setTimeout(function () {
          self.bell();
        }, 600);

        return true;
      });
  };

  Ambience.prototype.stop = function () {
    this.on = false;

    if (!this.ctx || !this.master) return;

    var gain = this.master.gain;
    var t = this.ctx.currentTime;
    gain.cancelScheduledValues(t);
    gain.setValueAtTime(Math.max(gain.value, 0.0001), t);
    gain.exponentialRampToValueAtTime(0.0001, t + 0.8);
  };

  var ambience = new Ambience();
  var soundBtn = doc.getElementById("soundBtn");

  function setSoundUI(on) {
    if (!soundBtn) return;
    soundBtn.classList.toggle("playing", on);
    soundBtn.setAttribute("aria-pressed", on ? "true" : "false");
    soundBtn.setAttribute("aria-label", on ? "关闭背景音乐" : "开启背景音乐");
  }

  function startAmbience() {
    ambience.start().then(function (ok) {
      setSoundUI(!!ok);
    });
  }

  if (!(window.AudioContext || window.webkitAudioContext) && soundBtn) {
    soundBtn.hidden = true;
  } else if (soundBtn) {
    soundBtn.addEventListener("click", function () {
      if (ambience.on) {
        ambience.stop();
        setSoundUI(false);
      } else {
        ambience.start().then(function (ok) {
          setSoundUI(!!ok);
          if (!ok) toast("当前环境无法播放音乐");
        });
      }
    });
  }

  /* ---------------- 提示 ---------------- */

  var toastEl = doc.getElementById("toast");
  var toastTimer = 0;

  function toast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toastEl.classList.remove("show");
    }, 2400);
  }

  /* ---------------- 复制 & 分享 ---------------- */

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText && !isFile) {
      return navigator.clipboard
        .writeText(text)
        .then(function () {
          return true;
        })
        .catch(function () {
          return legacyCopy(text);
        });
    }
    return Promise.resolve(legacyCopy(text));
  }

  function legacyCopy(text) {
    var ta = doc.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.top = "-1000px";
    ta.style.opacity = "0";
    doc.body.appendChild(ta);
    ta.select();

    var ok = false;
    try {
      ok = doc.execCommand("copy");
    } catch (err) {
      ok = false;
    }

    ta.remove();
    return ok;
  }

  var copyAddr = doc.getElementById("copyAddr");
  if (copyAddr) {
    copyAddr.addEventListener("click", function () {
      copyText(copyAddr.getAttribute("data-copy") || "").then(function (ok) {
        toast(ok ? "地址已复制" : "复制失败，请长按选择地址");
      });
    });
  }

  var shareBtn = doc.getElementById("shareBtn");
  if (shareBtn) {
    shareBtn.addEventListener("click", function () {
      var payload = {
        title: "十九载 · 向未来 | 欧为照明 19 周年暨新工业园乔迁盛典",
        text: "乔迁新址，智启新程。2027.01.17 18:00，欧为照明正门广场，期待如约相聚。",
        url: window.location.href
      };

      if (navigator.share) {
        navigator.share(payload).catch(function (err) {
          if (err && err.name === "AbortError") return;
          copyText(payload.url).then(function (ok) {
            toast(ok ? "邀请链接已复制" : "请手动复制浏览器地址");
          });
        });
        return;
      }

      copyText(payload.url).then(function (ok) {
        toast(ok ? "邀请链接已复制" : "请手动复制浏览器地址");
      });
    });
  }

  /* ---------------- 回执表单 ---------------- */

  var form = doc.getElementById("rsvpForm");
  var success = doc.getElementById("success");
  var successName = doc.getElementById("successName");
  var successMsg = doc.getElementById("successMsg");
  var editRsvp = doc.getElementById("editRsvp");
  var guestsField = doc.getElementById("guestsField");
  var guestsSelect = doc.getElementById("guests");
  var storageKey = "ouwei-19th-rsvp";
  var attendRadios = form
    ? Array.prototype.slice.call(form.querySelectorAll('input[name="attend"]'))
    : [];

  function syncGuests() {
    if (!form || !guestsField || !guestsSelect) return;

    var checked = form.querySelector('input[name="attend"]:checked');
    var attending = checked ? checked.value === "yes" : true;

    guestsField.classList.toggle("is-hidden", !attending);
    guestsSelect.disabled = !attending;
  }

  attendRadios.forEach(function (radio) {
    radio.addEventListener("change", syncGuests);
  });

  function readSaved() {
    try {
      var raw = window.localStorage.getItem(storageKey);
      return raw ? JSON.parse(raw) : null;
    } catch (err) {
      return null;
    }
  }

  function prefill(data) {
    if (!form || !data) return;

    var nameInput = doc.getElementById("name");
    var companyInput = doc.getElementById("company");
    var phoneInput = doc.getElementById("phone");

    if (nameInput && data.name) nameInput.value = data.name;
    if (companyInput && data.company) companyInput.value = data.company;
    if (phoneInput && data.phone) phoneInput.value = data.phone;

    if (data.attend) {
      attendRadios.forEach(function (radio) {
        radio.checked = radio.value === data.attend;
      });
    }

    if (data.guests && guestsSelect) {
      guestsSelect.value = String(data.guests);
    }

    syncGuests();
  }

  if (form) {
    syncGuests();
    prefill(readSaved());

    var phoneInput = doc.getElementById("phone");
    if (phoneInput) {
      phoneInput.addEventListener("input", function () {
        phoneInput.setCustomValidity("");
      });
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      var nameInput = doc.getElementById("name");
      var name = nameInput ? nameInput.value.trim() : "";
      var phone = phoneInput ? phoneInput.value.replace(/\s+/g, "") : "";

      if (nameInput) nameInput.value = name;
      if (phoneInput) phoneInput.value = phone;

      if (!name) {
        if (nameInput) nameInput.reportValidity();
        return;
      }

      if (!/^1[3-9]\d{9}$/.test(phone)) {
        if (phoneInput) {
          phoneInput.setCustomValidity("请输入 11 位有效手机号");
          phoneInput.reportValidity();
        }
        return;
      }

      if (phoneInput) phoneInput.setCustomValidity("");

      if (!form.reportValidity()) return;

      var checked = form.querySelector('input[name="attend"]:checked');
      var attend = checked ? checked.value : "yes";
      var guests = attend === "yes" && guestsSelect ? Number(guestsSelect.value) || 1 : 0;

      var data = {
        name: name,
        company: form.company ? form.company.value.trim() : "",
        phone: phone,
        attend: attend,
        guests: guests,
        createdAt: new Date().toISOString()
      };

      try {
        window.localStorage.setItem(storageKey, JSON.stringify(data));
      } catch (err) {
        /* 忽略隐私模式下的存储限制 */
      }

      if (successName) {
        successName.textContent = data.company ? data.name + " · " + data.company : data.name;
      }

      if (successMsg) {
        successMsg.textContent =
          attend === "yes"
            ? guests > 1
              ? "已为您预留 " + guests + " 个席位，期待与您共赴盛典。"
              : "已为您预留席位，期待与您共赴盛典。"
            : "期待下次与您相聚，感谢您的关注与祝福。";
      }

      form.hidden = true;
      if (success) {
        success.hidden = false;
        try {
          success.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "nearest" });
        } catch (err) {
          /* 旧浏览器忽略 */
        }
      }

      toast(attend === "yes" ? "回执已提交 · 期待相聚" : "回执已提交 · 感谢回复");
    });

    if (editRsvp) {
      editRsvp.addEventListener("click", function () {
        if (success) success.hidden = true;
        form.hidden = false;

        var nameInput = doc.getElementById("name");
        if (nameInput) {
          try {
            nameInput.focus({ preventScroll: true });
          } catch (err) {
            nameInput.focus();
          }
        }

        form.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
      });
    }
  }
})();
