// Fluxo das seis telas, música opcional e pequenas animações decorativas.
const screens = Array.from(document.querySelectorAll(".screen"));
const progress = document.querySelector(".progress");
const progressDots = Array.from(document.querySelectorAll(".progress-dot"));
const soundButton = document.querySelector(".sound-button");
const volumeButton = document.querySelector(".volume-button");
const volumePanel = document.querySelector("#volume-panel");
const volumeSlider = document.querySelector("#volume-slider");
const volumeValue = document.querySelector("#volume-value");
const musicEndedPrompt = document.querySelector("#music-ended-prompt");
const replayMusicButton = document.querySelector("#replay-music");
const playIcon = document.querySelector(".sound-icon--play");
const muteIcon = document.querySelector(".sound-icon--mute");
const audio = document.querySelector("#birthday-song");
const petalLayer = document.querySelector(".petal-layer");
let activeIndex = 0;
let transitionLocked = false;

audio.volume = 0.5;

// As fotos ficam no lugar mesmo antes de os arquivos serem adicionados.
document.querySelectorAll(".photo-card img").forEach((photo) => {
  photo.addEventListener("error", () => {
    const card = photo.closest(".photo-card");
    card?.classList.remove("has-photo");
    card?.classList.add("is-placeholder");
  });
  photo.addEventListener("load", () => {
    const card = photo.closest(".photo-card");
    card?.classList.remove("is-placeholder");
    card?.classList.add("has-photo");
  });
  if (photo.complete) {
    const card = photo.closest(".photo-card");
    if (photo.naturalWidth === 0) card?.classList.add("is-placeholder");
    else card?.classList.add("has-photo");
  }
});

function updateProgress() {
  progress.setAttribute("aria-label", `Progresso: etapa ${activeIndex + 1} de ${screens.length}`);
  progressDots.forEach((dot, index) => {
    dot.classList.toggle("is-current", index === activeIndex);
    dot.classList.toggle("is-done", index < activeIndex);
  });
}

function syncSoundButton() {
  const isPlaying = !audio.paused && !audio.ended;
  playIcon.hidden = isPlaying;
  muteIcon.hidden = !isPlaying;
  const label = isPlaying ? "Pausar música" : "Reproduzir música";
  soundButton.setAttribute("aria-label", label);
  soundButton.title = label;
}

function startMusic() {
  // A chamada acontece somente após uma ação da pessoa, conforme as regras do navegador.
  audio.play().then(syncSoundButton).catch(syncSoundButton);
}

function updateVolume() {
  const volume = Number(volumeSlider.value);
  audio.volume = volume;
  volumeValue.value = `${Math.round(volume * 100)}%`;
  volumeValue.textContent = `${Math.round(volume * 100)}%`;
}

function goTo(nextIndex) {
  if (transitionLocked || nextIndex < 0 || nextIndex >= screens.length || nextIndex === activeIndex) return;

  transitionLocked = true;
  const previous = screens[activeIndex];
  const next = screens[nextIndex];
  previous.classList.remove("is-active");
  previous.classList.add("is-leaving");
  previous.setAttribute("aria-hidden", "true");
  previous.inert = true;

  next.classList.remove("is-leaving");
  next.classList.add("is-active");
  next.setAttribute("aria-hidden", "false");
  next.inert = false;
  activeIndex = nextIndex;
  updateProgress();

  window.setTimeout(() => {
    previous.classList.remove("is-leaving");
    next.querySelector("h1, h2")?.focus({ preventScroll: true });
    transitionLocked = false;
  }, 570);

  if (nextIndex === screens.length - 1) showBloom();
}

function showBloom() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const colors = ["#d8919a", "#e4b5a5", "#c5a678", "#aab69a", "#c6a4bd"];
  for (let index = 0; index < 16; index += 1) {
    const petal = document.createElement("span");
    const angle = (Math.PI * 2 * index) / 16;
    const distance = 85 + Math.random() * 145;
    petal.className = "final-bloom";
    petal.style.setProperty("--burst-x", `${Math.cos(angle) * distance}px`);
    petal.style.setProperty("--burst-y", `${Math.sin(angle) * distance}px`);
    petal.style.setProperty("--burst-rotate", `${Math.round(Math.random() * 300)}deg`);
    petal.style.setProperty("--petal-color", colors[index % colors.length]);
    document.body.append(petal);
    window.setTimeout(() => petal.remove(), 2300);
  }
}

function restart() {
  // Voltar à capa não interrompe nem reinicia a música.
  goTo(0);
}

document.querySelectorAll("[data-next]").forEach((button) => {
  button.addEventListener("click", () => {
    if (activeIndex === 0) startMusic();
    goTo(activeIndex + 1);
  });
});

document.querySelector("[data-restart]").addEventListener("click", restart);

soundButton.addEventListener("click", () => {
  if (audio.paused) startMusic();
  else {
    audio.pause();
    syncSoundButton();
  }
});

volumeButton.addEventListener("click", () => {
  const isOpening = volumePanel.hidden;
  volumePanel.hidden = !isOpening;
  volumeButton.setAttribute("aria-expanded", String(isOpening));
  if (isOpening) volumeSlider.focus();
});

volumeSlider.addEventListener("input", updateVolume);

replayMusicButton.addEventListener("click", () => {
  try { audio.currentTime = 0; } catch { /* Sem áudio carregado, não há posição para reiniciar. */ }
  startMusic();
});

audio.addEventListener("play", syncSoundButton);
audio.addEventListener("pause", syncSoundButton);
audio.addEventListener("playing", () => { musicEndedPrompt.hidden = true; });
audio.addEventListener("ended", () => { musicEndedPrompt.hidden = false; });
audio.addEventListener("error", () => {
  // Arquivo ausente ou inválido: mantém o botão utilizável sem exibir erro na página.
  audio.pause();
  musicEndedPrompt.hidden = true;
  syncSoundButton();
});

function addBackgroundPetals() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  for (let index = 0; index < 9; index += 1) {
    const petal = document.createElement("span");
    petal.className = "petal";
    petal.style.left = `${5 + Math.random() * 90}%`;
    petal.style.setProperty("--petal-size", `${8 + Math.random() * 7}px`);
    petal.style.setProperty("--petal-duration", `${22 + Math.random() * 15}s`);
    petal.style.setProperty("--petal-delay", `${-Math.random() * 35}s`);
    petal.style.setProperty("--petal-drift-x", `${Math.round(Math.random() * 110 - 55)}px`);
    petalLayer.append(petal);
  }
}

// TODO: ajuste textos e descrições das fotos no index.html, se quiser personalizar mais.
screens.forEach((screen, index) => {
  screen.inert = index !== 0;
});
addBackgroundPetals();
updateProgress();
updateVolume();
syncSoundButton();
