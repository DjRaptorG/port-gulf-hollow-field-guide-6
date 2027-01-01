(function () {
  // Sway timer: tap to start, tap to stop.
  var swayBtn = document.getElementById("swayBtn");
  var swayRead = document.getElementById("swayRead");
  var startTime = null;
  var timerId = null;

  function tick() {
    var secs = (performance.now() - startTime) / 1000;
    swayRead.textContent = secs.toFixed(2) + " s";
  }

  swayBtn.addEventListener("click", function () {
    if (startTime === null) {
      startTime = performance.now();
      timerId = setInterval(tick, 50);
      swayBtn.textContent = "STOP";
    } else {
      clearInterval(timerId);
      tick();
      startTime = null;
      swayBtn.textContent = "START / STOP";
    }
  });

  // Knock test: a short synth note per trunk, using Web Audio.
  var ctx = null;
  function playNote(freq) {
    try {
      if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.4, ctx.currentTime + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.8);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.85);
    } catch (e) {
      // Audio not available. Fail quietly.
    }
  }

  var knocks = document.querySelectorAll(".knock");
  for (var i = 0; i < knocks.length; i++) {
    knocks[i].addEventListener("click", function (ev) {
      playNote(Number(ev.currentTarget.getAttribute("data-note")));
    });
  }

  // Field log: saved to localStorage so it survives a refresh.
  var KEY = "pgh-field-log";
  var list = document.getElementById("logList");
  var form = document.getElementById("logForm");
  var input = document.getElementById("newEntry");

  function loadExtra() {
    var saved = [];
    try { saved = JSON.parse(localStorage.getItem(KEY) || "[]"); } catch (e) {}
    saved.forEach(function (text) { prepend(text); });
  }

  function prepend(text) {
    var li = document.createElement("li");
    li.textContent = text;
    list.insertBefore(li, list.firstChild);
  }

  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    var text = input.value.trim();
    if (!text) return;
    prepend(text);
    var saved = [];
    try { saved = JSON.parse(localStorage.getItem(KEY) || "[]"); } catch (e) {}
    saved.push(text);
    try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (e) {}
    input.value = "";
  });

  loadExtra();
})();
