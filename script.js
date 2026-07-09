(function () {
  "use strict";

  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  window.scrollTo(0, 0);

  var tabs = ["home", "works", "system"];
  var launched = false;
  var typingDone = false;
  var looping = false;
  var activeSystem = false;
  var winZ = 120;
  var openCount = 0;

  var root = document.documentElement;
  var pillNav = document.getElementById("pillNav");
  var heroSection = document.getElementById("heroSection");
  var terminal = document.getElementById("introTerminal");
  var terminalLines = document.getElementById("terminalLines");
  var heroCta = document.getElementById("heroCta");
  var laptop = document.getElementById("introLaptop");
  var laptopScreen = document.getElementById("laptopScreen");
  var laptopBezel = document.getElementById("laptopBezel");
  var overlay = document.getElementById("transitionOverlay");
  var surface = document.getElementById("desktopSurface");
  var petalLayer = document.getElementById("petalLayer");
  var exitSection = document.getElementById("exitSection");
  var exitLaptop = document.getElementById("exitLaptop");
  var goodbyeScreen = document.getElementById("goodbyeScreen");
  var exitScreen = document.getElementById("exitScreen");
  var systemFrame = document.getElementById("systemFrame");

  var introLines = [
    { type: "cmd", text: "whoami" },
    { type: "output", text: "CLUBSSPADES" },
    { type: "blank" },
    { type: "cmd", text: "cat about.md" },
    { type: "output", text: "在 AI 时代认真建造自己的生活系统" },
    { type: "output", text: "INTJ / 网络安全 / game player" },
    { type: "output", text: "security notes → personal OS" },
    { type: "blank" },
    { type: "cmd", text: "echo \"1 human + AI = tiny studio\"" },
    { type: "gold", text: "1 human + AI = tiny studio" },
    { type: "blank" },
    { type: "cmd", text: "open clubsspades-os.app", cursor: true }
  ];

  function getTab() {
    var hash = location.hash.replace("#", "");
    return tabs.indexOf(hash) >= 0 ? hash : "home";
  }

  function setScrollLock() {
    root.classList.toggle("is-locked", getTab() === "home" && !launched);
  }

  function switchTab(tab) {
    tabs.forEach(function (name) {
      document.getElementById("page-" + name).classList.toggle("is-active", name === tab);
    });

    pillNav.querySelectorAll("button").forEach(function (button) {
      button.classList.toggle("is-active", button.dataset.tab === tab);
    });

    if (tab === "system" && !activeSystem) {
      systemFrame.src = systemFrame.dataset.src;
      activeSystem = true;
    }

    setScrollLock();
    window.scrollTo(0, 0);
    requestAnimationFrame(function () {
      window.scrollTo(0, 0);
    });
  }

  pillNav.addEventListener("click", function (event) {
    var button = event.target.closest("button[data-tab]");
    if (button) location.hash = button.dataset.tab;
  });

  window.addEventListener("hashchange", function () {
    switchTab(getTab());
  });

  function updateClock() {
    var now = new Date();
    document.getElementById("desktopClock").textContent =
      String(now.getHours()).padStart(2, "0") + ":" + String(now.getMinutes()).padStart(2, "0");
  }

  updateClock();
  setInterval(updateClock, 30000);

  function terminalLine(item) {
    var div = document.createElement("div");
    div.className = "term-line";

    if (item.type === "blank") {
      div.innerHTML = "&nbsp;";
    } else if (item.type === "cmd") {
      div.innerHTML =
        '<span class="term-prompt">$ </span><span class="term-cmd">' +
        escapeHtml(item.text) +
        "</span>" +
        (item.cursor ? '<span class="cursor" id="mainCursor"></span>' : "");
    } else if (item.type === "output") {
      div.innerHTML = '<span class="term-output">&gt; ' + escapeHtml(item.text) + "</span>";
    } else if (item.type === "gold") {
      div.innerHTML = '<span class="term-gold">&gt; ' + escapeHtml(item.text) + "</span>";
    }

    terminalLines.appendChild(div);
    return div;
  }

  function escapeHtml(text) {
    return String(text).replace(/[&<>"']/g, function (char) {
      return {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
      }[char];
    });
  }

  function finishIntro() {
    if (typingDone) return;
    typingDone = true;
    heroCta.classList.add("is-visible");
    pillNav.classList.remove("is-hidden");
  }

  function startIntro() {
    var delay = 0;
    var rendered = introLines.map(function (line) {
      var node = terminalLine(line);
      if (line.type === "blank") delay += 160;
      else if (line.type === "cmd") delay += 420;
      else delay += 150;

      node.style.animationDelay = delay + "ms";
      window.setTimeout(function () {
        node.classList.add("is-visible");
      }, 20);

      delay += line.type === "cmd" ? 540 : 260;
      return node;
    });

    var doneTimer = window.setTimeout(finishIntro, delay + 350);

    function skip() {
      if (typingDone) return;
      window.clearTimeout(doneTimer);
      rendered.forEach(function (node) {
        node.style.animationDelay = "0ms";
        node.classList.add("is-visible");
      });
      finishIntro();
    }

    heroSection.addEventListener("click", function () {
      if (!typingDone) skip();
    });

    document.addEventListener("keydown", function (event) {
      if (!typingDone && event.key !== "Enter") skip();
    });
  }

  function launch() {
    if (!typingDone || launched || getTab() !== "home") return;
    launched = true;
    heroCta.classList.remove("is-visible");

    var cursor = document.getElementById("mainCursor");
    if (cursor) cursor.remove();

    var launchLine = document.createElement("div");
    launchLine.className = "term-line";
    launchLine.innerHTML = '<span class="term-output">&gt; launching...</span>';
    terminalLines.appendChild(launchLine);
    window.setTimeout(function () {
      launchLine.classList.add("is-visible");
    }, 40);

    var progressLine = document.createElement("div");
    progressLine.className = "term-line";
    progressLine.innerHTML = '<span class="term-prompt" id="progressText">[░░░░░░░░░░░░] 0%</span>';
    terminalLines.appendChild(progressLine);

    window.setTimeout(function () {
      progressLine.classList.add("is-visible");
      animateProgress(beginZoom);
    }, 280);
  }

  function animateProgress(done) {
    var progress = 0;
    var length = 12;
    var progressText = document.getElementById("progressText");
    var timer = window.setInterval(function () {
      progress += 1;
      var filled = "█".repeat(progress);
      var empty = "░".repeat(Math.max(0, length - progress));
      if (progressText) {
        progressText.textContent = "[" + filled + empty + "] " + Math.round((progress / length) * 100) + "%";
      }
      if (progress >= length) {
        window.clearInterval(timer);
        done();
      }
    }, 78);
  }

  function beginZoom() {
    var rect = laptopScreen.getBoundingClientRect();
    var wrap = laptop.getBoundingClientRect();
    var vw = window.innerWidth;
    var vh = window.innerHeight;
    var scale = Math.max(vw / rect.width, vh / rect.height) * 1.06;
    var screenCenterX = rect.left + rect.width / 2;
    var screenCenterY = rect.top + rect.height / 2;
    var wrapCenterX = wrap.left + wrap.width / 2;
    var wrapCenterY = wrap.top + wrap.height / 2;
    var tx = vw / 2 - (wrapCenterX + (screenCenterX - wrapCenterX) * scale);
    var ty = vh / 2 - (wrapCenterY + (screenCenterY - wrapCenterY) * scale);

    window.setTimeout(function () {
      terminal.classList.add("is-fading");
    }, 180);

    laptop.classList.add("is-zooming");
    requestAnimationFrame(function () {
      laptop.style.transform = "translate(" + tx + "px, " + ty + "px) scale(" + scale + ")";
    });

    window.setTimeout(function () {
      overlay.classList.add("is-active");
    }, 1180);

    window.setTimeout(function () {
      heroSection.style.display = "none";
      root.classList.remove("is-locked");
      window.scrollTo(0, 0);
      window.setTimeout(function () {
        overlay.classList.remove("is-active");
      }, 260);
    }, 1720);
  }

  document.addEventListener("keydown", function (event) {
    if (event.key === "Enter" && !launched) launch();
  });

  laptopBezel.addEventListener("click", function () {
    if (typingDone) launch();
  });

  heroCta.addEventListener("click", launch);

  function createPetals() {
    var count = window.innerWidth <= 820 ? 18 : 32;
    petalLayer.innerHTML = "";

    for (var index = 0; index < count; index += 1) {
      var petal = document.createElement("span");
      var width = 7 + ((index * 5) % 13);
      petal.className = "sakura-petal";
      petal.style.setProperty("--left", ((index * 17) % 106) + "vw");
      petal.style.setProperty("--w", width + "px");
      petal.style.setProperty("--op", 0.32 + ((index * 7) % 13) / 20);
      petal.style.setProperty("--blur", ((index * 3) % 4) * 0.35 + "px");
      petal.style.setProperty("--r", ((index * 37) % 180) + "deg");
      petal.style.setProperty("--drift", -80 + ((index * 29) % 170) + "px");
      petal.style.setProperty("--dur", 11 + ((index * 5) % 15) + "s");
      petal.style.setProperty("--sway", 2.8 + ((index * 2) % 7) / 2 + "s");
      petal.style.setProperty("--delay", -1 * ((index * 13) % 24) + "s");
      petalLayer.appendChild(petal);
    }
  }

  function activatePetals() {
    surface.addEventListener("click", function (event) {
      if (event.target.closest(".desktop-icon, .os-window, .sticker")) return;
      var petal = document.createElement("span");
      petal.className = "click-petal";
      petal.style.left = event.clientX + "px";
      petal.style.top = event.clientY + "px";
      petal.style.rotate = Math.round(Math.random() * 160) + "deg";
      document.body.appendChild(petal);
      window.setTimeout(function () {
        petal.remove();
      }, 900);
    });
  }

  function makeDraggable(el, handle) {
    var activeHandle = handle || el;
    activeHandle.addEventListener("pointerdown", function (event) {
      if (event.button !== 0) return;
      if (event.target.closest("[data-close-window], .traffic button:nth-child(1)")) return;
      event.preventDefault();
      el.style.zIndex = ++winZ;
      var startX = event.clientX;
      var startY = event.clientY;
      var startLeft = el.offsetLeft;
      var startTop = el.offsetTop;

      function move(moveEvent) {
        el.style.left = startLeft + moveEvent.clientX - startX + "px";
        el.style.top = startTop + moveEvent.clientY - startY + "px";
      }

      function up() {
        document.removeEventListener("pointermove", move);
        document.removeEventListener("pointerup", up);
      }

      document.addEventListener("pointermove", move);
      document.addEventListener("pointerup", up);
    });
  }

  function makeResizable(win) {
    var handle = document.createElement("div");
    handle.className = "resize-handle";
    win.appendChild(handle);

    handle.addEventListener("pointerdown", function (event) {
      event.preventDefault();
      event.stopPropagation();
      var startX = event.clientX;
      var startY = event.clientY;
      var startW = win.offsetWidth;
      var startH = win.offsetHeight;

      function move(moveEvent) {
        win.style.width = Math.max(280, startW + moveEvent.clientX - startX) + "px";
        win.style.height = Math.max(180, startH + moveEvent.clientY - startY) + "px";
      }

      function up() {
        document.removeEventListener("pointermove", move);
        document.removeEventListener("pointerup", up);
      }

      document.addEventListener("pointermove", move);
      document.addEventListener("pointerup", up);
    });
  }

  function addChrome(win) {
    var chrome = document.createElement("div");
    chrome.className = "window-chrome";
    var traffic = document.createElement("div");
    traffic.className = "traffic";
    traffic.innerHTML =
      '<button type="button" aria-label="关闭" data-close-window></button><button type="button" aria-label="最小化"></button><button type="button" aria-label="缩放"></button>';
    win.insertBefore(chrome, win.firstChild);
    win.insertBefore(traffic, win.firstChild);
    traffic.querySelector("[data-close-window]").addEventListener("click", function (event) {
      event.stopPropagation();
      win.remove();
    });
    makeDraggable(win, chrome);
    makeResizable(win);
    win.addEventListener("pointerdown", function () {
      win.style.zIndex = ++winZ;
    });
    win.querySelectorAll("[data-close-window]").forEach(function (button) {
      button.addEventListener("click", function () {
        win.remove();
      });
    });
    win.querySelectorAll("[data-goto]").forEach(function (link) {
      link.addEventListener("click", function (event) {
        event.preventDefault();
        location.hash = link.dataset.goto;
      });
    });
    win.querySelectorAll(".folder-grid [data-win]").forEach(function (button) {
      button.addEventListener("dblclick", function () {
        openWindow(button.dataset.win);
      });
      button.addEventListener("click", function (event) {
        if (event.detail >= 2) openWindow(button.dataset.win);
      });
    });
  }

  function openWindow(templateId) {
    var existing = surface.querySelector('.os-window[data-from="' + templateId + '"]');
    if (existing) {
      existing.style.zIndex = ++winZ;
      return;
    }

    var template = document.getElementById(templateId);
    if (!template) return;

    var win = template.content.firstElementChild.cloneNode(true);
    win.dataset.from = templateId;
    addChrome(win);

    var isAgent = win.classList.contains("agent-window");
    var surfW = surface.offsetWidth || window.innerWidth;
    var surfH = surface.offsetHeight || window.innerHeight;
    var isSmall = window.innerWidth <= 820;
    var surfRect = surface.getBoundingClientRect();
    var safeViewportTop = 38;
    var visibleTop = Math.max(0, safeViewportTop - surfRect.top);
    var visibleHeight = Math.max(240, Math.min(surfH - visibleTop, window.innerHeight - safeViewportTop));

    if (isAgent) {
      var agentW = Math.min(720, surfW * 0.92);
      var agentH = Math.min(560, Math.max(460, visibleHeight * 0.9));
      win.style.width = agentW + "px";
      win.style.height = agentH + "px";
      win.style.left = Math.max(8, (surfW - agentW) / 2) + "px";
      win.style.top = visibleTop + Math.max(8, (visibleHeight - agentH) / 2 - 20) + "px";
    } else {
      var offset = (openCount % 5) * (isSmall ? 16 : 36);
      win.style.left = (isSmall ? 12 : 150) + offset + "px";
      win.style.top = visibleTop + (isSmall ? 56 : 60) + offset + "px";
    }

    win.style.zIndex = ++winZ;
    openCount += 1;
    surface.appendChild(win);
  }

  function makeDesktopIcons() {
    surface.querySelectorAll(".desktop-icon").forEach(function (icon) {
      icon.addEventListener("pointerdown", function (event) {
        if (event.button !== 0) return;
        event.preventDefault();
        surface.querySelectorAll(".desktop-icon").forEach(function (node) {
          node.classList.remove("is-selected");
        });
        icon.classList.add("is-selected");

        var rect = icon.getBoundingClientRect();
        var surfRect = surface.getBoundingClientRect();
        var startX = event.clientX;
        var startY = event.clientY;
        var startLeft = rect.left - surfRect.left;
        var startTop = rect.top - surfRect.top;
        var dragged = false;
        icon.style.right = "auto";
        icon.style.left = startLeft + "px";
        icon.style.top = startTop + "px";

        function move(moveEvent) {
          var dx = moveEvent.clientX - startX;
          var dy = moveEvent.clientY - startY;
          if (Math.abs(dx) > 4 || Math.abs(dy) > 4) dragged = true;
          icon.style.left = startLeft + dx + "px";
          icon.style.top = startTop + dy + "px";
        }

        function up() {
          document.removeEventListener("pointermove", move);
          document.removeEventListener("pointerup", up);
          icon.dataset.dragged = dragged ? "1" : "";
        }

        document.addEventListener("pointermove", move);
        document.addEventListener("pointerup", up);
      });

      icon.addEventListener("dblclick", function () {
        openWindow(icon.dataset.win);
      });

      icon.addEventListener("click", function (event) {
        if (event.detail >= 2 && !icon.dataset.dragged) openWindow(icon.dataset.win);
      });
    });
  }

  function makeStickerDraggable() {
    var sticker = document.getElementById("profileSticker");
    makeDraggable(sticker);
    sticker.addEventListener("pointerdown", function () {
      sticker.style.right = "auto";
      sticker.style.bottom = "auto";
      sticker.style.left = sticker.offsetLeft + "px";
      sticker.style.top = sticker.offsetTop + "px";
    });
  }

  function handleExitScroll() {
    if (!launched || looping || getTab() !== "home") return;
    var rect = exitSection.getBoundingClientRect();
    var scrollable = exitSection.offsetHeight - window.innerHeight;
    var progress = Math.max(0, Math.min(1, -rect.top / scrollable));
    var screenW = window.innerWidth <= 820 ? 348 : 680;
    var screenH = window.innerWidth <= 820 ? 260 : 440;
    var base = Math.max(window.innerWidth / screenW, window.innerHeight / screenH) * 1.06;
    var ease = easeInOut(Math.min(1, progress / 0.54));
    var scale = base - (base - 1) * ease;
    exitLaptop.style.transform = "scale(" + Math.max(1, scale) + ")";

    if (progress > 0.28) {
      goodbyeScreen.classList.add("is-visible");
      goodbyeScreen.style.opacity = easeInOut(Math.min(1, (progress - 0.28) / 0.28));
    } else {
      goodbyeScreen.classList.remove("is-visible");
      goodbyeScreen.style.opacity = 0;
    }
  }

  function easeInOut(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  var scrollTicking = false;
  window.addEventListener(
    "scroll",
    function () {
      if (scrollTicking) return;
      scrollTicking = true;
      requestAnimationFrame(function () {
        scrollTicking = false;
        handleExitScroll();
      });
    },
    { passive: true }
  );

  document.getElementById("backToStart").addEventListener("click", function () {
    if (looping) return;
    looping = true;
    overlay.classList.add("is-active");
    window.setTimeout(function () {
      window.scrollTo(0, 0);
      goodbyeScreen.classList.remove("is-visible");
      goodbyeScreen.style.opacity = 0;
      exitLaptop.style.transform = "";
      window.setTimeout(function () {
        overlay.classList.remove("is-active");
        looping = false;
      }, 300);
    }, 320);
  });

  var lastY = 0;
  window.addEventListener(
    "scroll",
    function () {
      if (!launched || looping || getTab() !== "home") return;
      var y = window.scrollY || window.pageYOffset;
      var max = document.documentElement.scrollHeight - window.innerHeight;
      if (y >= max - 50 && y > lastY) {
        document.getElementById("backToStart").click();
      }
      lastY = y;
    },
    { passive: true }
  );

  createPetals();
  activatePetals();
  makeDesktopIcons();
  makeStickerDraggable();
  startIntro();
  switchTab(getTab());
})();
