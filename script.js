/* =========================================================
   EASY CUSTOMIZATION CONFIG
   ========================================================= */
const CONFIG = {
  recipientName: "Fatima",
  passcode: "0101", // 1 Jan
  typeSpeedMs: 30,
  letterText: `Dear Fatima,

There is a big difference between wishing someone a happy birthday and thanking God that they exist. Today, I do both.

If life has taught me anything, it is that everything else comes second. The noise, the stress, the daily routines—it all fades away when I look at you. You are my calm in a busy world, my greatest comfort, and the person who showed me what really matters.

I don't just love you, Fatima—I respect who you are, I admire your kindness and strength, and I feel so lucky just to have you in my life. Every dream I have for the future has you right at the center of it.

You are, and will always be, the most important part of my life.

With all my love and respect,
— Haris Shah`
};

/* =========================================================
   WEB AUDIO SYNTH SOUND EFFECTS + BACKGROUND MUSIC TOGGLE
   ========================================================= */
const bgMusic = document.getElementById("bg-music");
const btnAudio = document.getElementById("btn-audio");
const audioIcon = document.getElementById("audio-icon");
let audioCtx = null;
let musicPlaying = false;

function ensureAudioContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }
}

function tryStartMusic() {
  if (musicPlaying) return;
  bgMusic.play().then(() => {
    musicPlaying = true;
    audioIcon.textContent = "🔊";
  }).catch(() => {});
}

btnAudio.addEventListener("click", () => {
  ensureAudioContext();
  if (musicPlaying) {
    bgMusic.pause();
    musicPlaying = false;
    audioIcon.textContent = "🔇";
  } else {
    bgMusic.play().then(() => {
      musicPlaying = true;
      audioIcon.textContent = "🔊";
    }).catch(() => {});
  }
});

function playTone(freq, duration = 0.15, type = "sine", vol = 0.12) {
  try {
    ensureAudioContext();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gain.gain.setValueAtTime(vol, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  } catch (_) {}
}

function playPopSound() {
  playTone(520, 0.08, "triangle", 0.18);
  setTimeout(() => playTone(780, 0.1, "sine", 0.14), 40);
}

function playChime() {
  [523.25, 659.25, 783.99, 1046.5].forEach((n, i) => {
    setTimeout(() => playTone(n, 0.35, "sine", 0.12), i * 90);
  });
}

function playFireworkBoom() {
  try {
    ensureAudioContext();
    const bufferSize = audioCtx.sampleRate * 0.35;
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (audioCtx.sampleRate * 0.09));
    }
    const noise = audioCtx.createBufferSource();
    noise.buffer = buffer;

    const filter = audioCtx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 650;

    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(0.22, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.35);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);
    noise.start();
  } catch (_) {}
}

// Fullscreen toggle
document.getElementById("btn-fullscreen").addEventListener("click", () => {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen().catch(() => {});
  } else {
    document.exitFullscreen().catch(() => {});
  }
});

/* =========================================================
   AMBIENT FLOATING HEARTS
   ========================================================= */
const heartsLayer = document.getElementById("ambient-hearts");
const heartEmojis = ["💖", "💕", "💗", "💓", "✨", "🌸"];

setInterval(() => {
  const el = document.createElement("span");
  el.className = "ambient-heart";
  el.textContent = heartEmojis[Math.floor(Math.random() * heartEmojis.length)];
  el.style.left = `${Math.random() * 100}%`;
  el.style.fontSize = `${14 + Math.random() * 18}px`;
  el.style.animationDuration = `${6 + Math.random() * 6}s`;
  heartsLayer.appendChild(el);
  setTimeout(() => el.remove(), 12000);
}, 650);

/* =========================================================
   CANVAS PHYSICS ENGINE: FIREWORKS & CONFETTI
   ========================================================= */
const canvas = document.getElementById("fx-canvas");
const ctx = canvas.getContext("2d");
let particles = [];
let rockets = [];
let fireworkShowInterval = null;

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

const palette = ["#ff4081", "#f50057", "#ffca28", "#7c4dff", "#00e5ff", "#ff80ab", "#ffffff"];

function spawnConfetti(x, y, count = 45) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 2 + Math.random() * 7;
    particles.push({
      type: "confetti",
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 3,
      size: 5 + Math.random() * 6,
      color: palette[Math.floor(Math.random() * palette.length)],
      alpha: 1,
      decay: 0.012 + Math.random() * 0.01,
      rotation: Math.random() * 360,
      vRot: (Math.random() - 0.5) * 12
    });
  }
}

function explodeFirework(x, y) {
  playFireworkBoom();
  const baseColor = palette[Math.floor(Math.random() * palette.length)];
  const secondColor = palette[Math.floor(Math.random() * palette.length)];
  const count = 75;
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.15;
    const speed = 1.5 + Math.random() * 6.5;
    particles.push({
      type: "spark",
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: 2.5 + Math.random() * 2.5,
      color: i % 2 === 0 ? baseColor : secondColor,
      alpha: 1,
      decay: 0.013 + Math.random() * 0.012
    });
  }
}

function launchFirework(targetX = null, targetY = null) {
  const startX = canvas.width * (0.2 + Math.random() * 0.6);
  const startY = canvas.height + 10;
  const tx = targetX ?? canvas.width * (0.18 + Math.random() * 0.64);
  const ty = targetY ?? canvas.height * (0.15 + Math.random() * 0.35);
  const flightFrames = 36;

  rockets.push({
    x: startX,
    y: startY,
    vx: (tx - startX) / flightFrames,
    vy: (ty - startY) / flightFrames,
    framesLeft: flightFrames,
    color: palette[Math.floor(Math.random() * palette.length)]
  });
}

function startFireworksShow(durationMs = 6000) {
  launchFirework();
  setTimeout(() => launchFirework(), 300);
  if (fireworkShowInterval) clearInterval(fireworkShowInterval);
  fireworkShowInterval = setInterval(() => {
    launchFirework();
  }, 550);

  if (durationMs > 0) {
    setTimeout(() => {
      clearInterval(fireworkShowInterval);
      fireworkShowInterval = null;
    }, durationMs);
  }
}

function animateCanvas() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  for (let i = rockets.length - 1; i >= 0; i--) {
    const r = rockets[i];
    r.x += r.vx;
    r.y += r.vy;
    r.framesLeft--;

    ctx.beginPath();
    ctx.arc(r.x, r.y, 3.5, 0, Math.PI * 2);
    ctx.fillStyle = r.color;
    ctx.fill();

    if (r.framesLeft <= 0) {
      explodeFirework(r.x, r.y);
      rockets.splice(i, 1);
    }
  }

  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.08;
    p.vx *= 0.985;
    p.alpha -= p.decay;

    if (p.alpha <= 0) {
      particles.splice(i, 1);
      continue;
    }

    ctx.save();
    ctx.globalAlpha = p.alpha;
    ctx.fillStyle = p.color;

    if (p.type === "confetti") {
      p.rotation += p.vRot;
      ctx.translate(p.x, p.y);
      ctx.rotate((p.rotation * Math.PI) / 180);
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
    } else {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  requestAnimationFrame(animateCanvas);
}
animateCanvas();

/* =========================================================
   STAGE NAVIGATION HELPER
   ========================================================= */
function goToStage(idOrNum) {
  document.querySelectorAll(".stage").forEach((s) => s.classList.remove("active"));
  const targetId = typeof idOrNum === "number" ? `stage-${idOrNum}` : idOrNum;
  const next = document.getElementById(targetId);
  if (next) next.classList.add("active");
}

/* =========================================================
   STAGE 1: HEART PADLOCK KEYPAD
   ========================================================= */
let enteredPin = "";
const pinBoxes = document.querySelectorAll(".pin-box");
const pinSlots = document.getElementById("pin-slots");
const heartLock = document.getElementById("heart-lock");

function updatePinUI() {
  pinBoxes.forEach((box, idx) => {
    if (idx < enteredPin.length) {
      box.textContent = "❤";
      box.classList.add("filled");
    } else {
      box.textContent = "";
      box.classList.remove("filled");
    }
  });
}

document.getElementById("keypad").addEventListener("click", (e) => {
  const btn = e.target.closest(".key");
  if (!btn) return;
  tryStartMusic();
  playTone(620, 0.07, "sine", 0.1);

  const val = btn.dataset.key;
  if (val === "del") {
    enteredPin = enteredPin.slice(0, -1);
    updatePinUI();
    return;
  }

  if (enteredPin.length < 4) {
    enteredPin += val;
    updatePinUI();
  }

  if (enteredPin.length === 4) {
    if (enteredPin === CONFIG.passcode) {
      heartLock.classList.add("unlocked");
      playChime();
      spawnConfetti(window.innerWidth / 2, window.innerHeight / 2, 60);
      launchFirework();
      setTimeout(() => goToStage(2), 750);
    } else {
      playTone(190, 0.25, "sawtooth", 0.12);
      pinSlots.classList.add("shake");
      setTimeout(() => {
        pinSlots.classList.remove("shake");
        enteredPin = "";
        updatePinUI();
      }, 450);
    }
  }
});

/* =========================================================
   STAGE 2: GREETING & RUNAWAY "NO" BUTTON
   ========================================================= */
const btnYes = document.getElementById("btn-yes");
const btnNo = document.getElementById("btn-no");

function dodgeNoButton() {
  playTone(440, 0.08, "triangle", 0.1);
  const pad = 24;
  const maxX = window.innerWidth - btnNo.offsetWidth - pad;
  const maxY = window.innerHeight - btnNo.offsetHeight - pad;
  const randX = Math.max(pad, Math.floor(Math.random() * maxX));
  const randY = Math.max(pad, Math.floor(Math.random() * maxY));

  btnNo.style.position = "fixed";
  btnNo.style.left = `${randX}px`;
  btnNo.style.top = `${randY}px`;
  btnNo.style.transform = `rotate(${(Math.random() - 0.5) * 24}deg)`;
}

btnNo.addEventListener("mouseenter", dodgeNoButton);
btnNo.addEventListener("touchstart", (e) => {
  e.preventDefault();
  dodgeNoButton();
}, { passive: false });
btnNo.addEventListener("click", dodgeNoButton);

btnYes.addEventListener("click", () => {
  playChime();
  spawnConfetti(window.innerWidth / 2, window.innerHeight / 2, 70);
  startFireworksShow(3000);
  setTimeout(() => goToStage(3), 500);
});

/* =========================================================
   STAGE 3: BALLOON POPPING MINI-GAME
   ========================================================= */
let poppedCount = 0;
const counterPill = document.getElementById("balloon-counter");
const mergedPhrase = document.getElementById("merged-phrase");

document.querySelectorAll(".balloon-slot").forEach((slot) => {
  const balloon = slot.querySelector(".balloon");
  balloon.addEventListener("click", () => {
    if (balloon.classList.contains("popped")) return;
    balloon.classList.add("popped");
    slot.classList.add("done");
    poppedCount++;
    counterPill.textContent = `${poppedCount}/4 POPPED`;

    playPopSound();
    const rect = balloon.getBoundingClientRect();
    spawnConfetti(rect.left + rect.width / 2, rect.top + rect.height / 2, 40);

    if (poppedCount === 4) {
      setTimeout(() => {
        mergedPhrase.classList.remove("hidden");
        playChime();
        launchFirework();
        setTimeout(() => launchFirework(), 350);
      }, 400);

      setTimeout(() => {
        goToStage(4);
        initMicrophoneBlow();
      }, 2500);
    }
  });
});

/* =========================================================
   STAGE 4: INTERACTIVE CANDLE BLOWING
   ========================================================= */
let candleBlown = false;
let micStream = null;
const candleFlame = document.getElementById("candle-flame");
const smokeContainer = document.getElementById("smoke-container");
const wishOverlay = document.getElementById("wish-overlay");
const micPrompt = document.getElementById("mic-prompt");

function blowOutCandle() {
  if (candleBlown) return;
  candleBlown = true;

  if (micStream) {
    micStream.getTracks().forEach((t) => t.stop());
  }

  candleFlame.classList.add("out");
  playTone(300, 0.3, "sine", 0.1);

  for (let i = 0; i < 6; i++) {
    setTimeout(() => {
      const puff = document.createElement("div");
      puff.className = "smoke-puff";
      smokeContainer.appendChild(puff);
      setTimeout(() => puff.remove(), 1600);
    }, i * 160);
  }

  document.body.classList.add("wish-mode");
  micPrompt.classList.add("hidden");
  wishOverlay.classList.remove("hidden");
  playChime();
  startFireworksShow(3600);

  setTimeout(() => {
    document.body.classList.remove("wish-mode");
    goToStage(5);
  }, 4000);
}

document.getElementById("cake-tap-area").addEventListener("click", blowOutCandle);

async function initMicrophoneBlow() {
  try {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return;
    micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    ensureAudioContext();
    const source = audioCtx.createMediaStreamSource(micStream);
    const analyser = audioCtx.createAnalyser();
    analyser.fftSize = 256;
    source.connect(analyser);

    const dataArray = new Uint8Array(analyser.frequencyBinCount);
    function detectBlow() {
      if (candleBlown) return;
      analyser.getByteFrequencyData(dataArray);
      let sum = 0;
      for (let i = 0; i < dataArray.length; i++) sum += dataArray[i];
      const avg = sum / dataArray.length;

      if (avg > 55) {
        blowOutCandle();
        return;
      }
      requestAnimationFrame(detectBlow);
    }
    detectBlow();
  } catch (_) {}
}

/* =========================================================
   STAGE 5: HEART OF ROSES INTERACTIONS
   ========================================================= */
const orbitArena = document.getElementById("bouquet-orbit-arena");
const btnToggleOrbit = document.getElementById("btn-toggle-orbit");
let orbitPaused = false;

btnToggleOrbit.addEventListener("click", () => {
  orbitPaused = !orbitPaused;
  orbitArena.classList.toggle("paused", orbitPaused);
  btnToggleOrbit.textContent = orbitPaused ? "▶ Resume Orbit" : "⏸ Pause Orbit";
});

document.getElementById("rose-heart-btn").addEventListener("click", (e) => {
  const rect = e.currentTarget.getBoundingClientRect();
  playPopSound();
  spawnConfetti(rect.left + rect.width / 2, rect.top + rect.height / 2, 45);
});

document.getElementById("btn-bouquet-next").addEventListener("click", () => {
  playTone(660, 0.12, "sine", 0.12);
  spawnConfetti(window.innerWidth / 2, window.innerHeight / 2, 40);
  goToStage("stage-promises");
});

/* =========================================================
   STAGE 6: PROMISES 3D FLIP CARDS
   ========================================================= */
const promiseCards = document.querySelectorAll(".flip-card");
const progressPill = document.getElementById("promise-progress");
const btnRevealPromises = document.getElementById("btn-reveal-promises");
const btnPromisesNext = document.getElementById("btn-promises-next");

function updatePromiseProgress() {
  const flippedCount = document.querySelectorAll(".flip-card.flipped").length;
  progressPill.textContent = `${flippedCount} / 4 Promises Opened`;
  btnRevealPromises.textContent = flippedCount === 4 ? "Reset Cards" : "Reveal All";
  if (flippedCount === 4) {
    btnPromisesNext.classList.add("pulse-glow");
  } else {
    btnPromisesNext.classList.remove("pulse-glow");
  }
}

promiseCards.forEach((card) => {
  card.addEventListener("click", () => {
    const wasFlipped = card.classList.contains("flipped");
    card.classList.toggle("flipped");
    playTone(wasFlipped ? 480 : 680, 0.1, "sine", 0.1);
    if (!wasFlipped) {
      const rect = card.getBoundingClientRect();
      spawnConfetti(rect.left + rect.width / 2, rect.top + rect.height / 2, 22);
    }
    updatePromiseProgress();
    if (document.querySelectorAll(".flip-card.flipped").length === 4 && !wasFlipped) {
      playChime();
    }
  });
});

btnRevealPromises.addEventListener("click", () => {
  const allOpen = document.querySelectorAll(".flip-card.flipped").length === 4;
  promiseCards.forEach((c) => c.classList.toggle("flipped", !allOpen));
  if (!allOpen) {
    playChime();
    spawnConfetti(window.innerWidth / 2, window.innerHeight / 2, 55);
  }
  updatePromiseProgress();
});

btnPromisesNext.addEventListener("click", () => {
  playTone(700, 0.12, "sine", 0.12);
  goToStage("stage-memories");
});

document.getElementById("btn-memories-next").addEventListener("click", () => {
  playTone(740, 0.12, "sine", 0.12);
  goToStage(6);
});

/* =========================================================
   INTERACTIVE ENVELOPE
   ========================================================= */
const envelope = document.getElementById("envelope");
let envelopeOpened = false;

document.getElementById("envelope-trigger").addEventListener("click", () => {
  if (envelopeOpened) return;
  envelopeOpened = true;
  envelope.classList.add("open");
  playChime();
  spawnConfetti(window.innerWidth / 2, window.innerHeight / 2, 50);

  setTimeout(() => {
    goToStage(7);
    startTypewriter();
  }, 1100);
});

/* =========================================================
   TYPEWRITER BIRTHDAY LETTER
   ========================================================= */
const typewriterEl = document.getElementById("typewriter-text");
const btnSkipType = document.getElementById("btn-skip-type");
const btnLetterNext = document.getElementById("btn-letter-next");
let typeTimer = null;

function finishTypewriter() {
  if (typeTimer) clearInterval(typeTimer);
  typewriterEl.textContent = CONFIG.letterText;
  typewriterEl.classList.add("done");
  btnSkipType.classList.add("hidden");
  btnLetterNext.classList.remove("hidden");
}

function startTypewriter() {
  let idx = 0;
  typewriterEl.textContent = "";
  typewriterEl.classList.remove("done");

  typeTimer = setInterval(() => {
    idx++;
    typewriterEl.textContent = CONFIG.letterText.slice(0, idx);
    const card = document.getElementById("letter-card");
    card.scrollTop = card.scrollHeight;

    if (idx >= CONFIG.letterText.length) {
      finishTypewriter();
    }
  }, CONFIG.typeSpeedMs);
}

btnSkipType.addEventListener("click", finishTypewriter);

btnLetterNext.addEventListener("click", () => {
  playTone(720, 0.14, "sine", 0.12);
  goToStage(8);
});

/* =========================================================
   FINAL GIFT BOX & FIREWORKS GRAND FINALE
   ========================================================= */
const giftBox = document.getElementById("gift-box");
const giftIntro = document.getElementById("gift-intro");
const finaleCard = document.getElementById("finale-card");
let giftOpened = false;

giftBox.addEventListener("click", () => {
  if (giftOpened) return;
  giftOpened = true;
  giftBox.classList.remove("wobble");
  giftBox.classList.add("opened");

  playChime();
  spawnConfetti(window.innerWidth / 2, window.innerHeight / 2, 110);
  startFireworksShow(0);

  setTimeout(() => {
    giftIntro.classList.add("hidden");
    finaleCard.classList.remove("hidden");
  }, 650);
});

document.getElementById("btn-replay").addEventListener("click", () => {
  location.reload();
});
