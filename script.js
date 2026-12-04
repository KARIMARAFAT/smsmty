(() => {
  const storageKey = "sesamti-birthday-state";
  const audio = document.getElementById("backgroundMusic");
  const musicToggle = document.getElementById("musicToggle");
  const musicIcon = document.getElementById("musicIcon");
  const musicBars = document.getElementById("musicBars");
  const musicStatus = document.getElementById("musicStatus");
  const envelopeToggle = document.getElementById("envelopeToggle");
  const letterPanel = document.getElementById("letterPanel");
  const envelopeAction = document.getElementById("envelopeAction");
  const celebrateButton = document.getElementById("celebrateButton");
  const countdown = document.getElementById("countdown");
  const celebrationMessage = document.getElementById("celebrationMessage");
  const confettiLayer = document.getElementById("confettiLayer");
  const celebrateCard = document.querySelector(".celebrate-card");
  const confettiColors = ["#4a3026", "#6b4636", "#b8947d", "#a77b52", "#d6b78f"];
  const birthdayExperience = document.getElementById("birthdayExperience");
  const lockScreen = document.getElementById("lockScreen");
  const unlockForm = document.getElementById("unlockForm");
  const passcodeInput = document.getElementById("birthdayPasscode");
  const lockFeedback = document.getElementById("lockFeedback");
  const birthdayPasscode = "1712";
  const lockStorageKey = "sesamti-birthday-unlocked";
  let firstInteractionHandled = false;

  function markFirstInteractionHandled() {
    if (firstInteractionHandled) return;
    firstInteractionHandled = true;
    document.removeEventListener("pointerdown", handleFirstInteraction, true);
    document.removeEventListener("keydown", handleFirstInteraction, true);
  }

  function revealBirthdayExperience() {
    lockScreen.hidden = true;
    birthdayExperience.hidden = false;
    try {
      sessionStorage.setItem(lockStorageKey, "true");
    } catch {
      // The lock still opens when session storage is unavailable.
    }
    markFirstInteractionHandled();
    void tryStartMusic();
    document.getElementById("hero-title").focus({ preventScroll: true });
  }

  let isUnlockedForSession = false;
  try {
    isUnlockedForSession = sessionStorage.getItem(lockStorageKey) === "true";
  } catch {
    isUnlockedForSession = false;
  }
  if (isUnlockedForSession) {
    lockScreen.hidden = true;
    birthdayExperience.hidden = false;
  }

  unlockForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (passcodeInput.value.trim() !== birthdayPasscode) {
      passcodeInput.setAttribute("aria-invalid", "true");
      passcodeInput.value = "";
      lockFeedback.textContent = "مش هو ده.. جرّبي تاني يا سمسمتي 🤎";
      passcodeInput.focus();
      return;
    }

    passcodeInput.removeAttribute("aria-invalid");
    lockFeedback.textContent = "";
    revealBirthdayExperience();
  });

  passcodeInput.addEventListener("input", () => {
    passcodeInput.removeAttribute("aria-invalid");
    lockFeedback.textContent = "";
  });

  function readSavedState() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || "{}");
      return saved && typeof saved === "object" ? saved : {};
    } catch {
      return {};
    }
  }

  const savedState = readSavedState();

  function saveState(update) {
    Object.assign(savedState, update);
    try {
      localStorage.setItem(storageKey, JSON.stringify(savedState));
    } catch {
      // The experience remains usable when browser storage is unavailable.
    }
  }

  function setMusicPlaying(isPlaying) {
    musicToggle.setAttribute("aria-pressed", String(isPlaying));
    musicToggle.setAttribute("aria-label", isPlaying ? "إيقاف الأغنية" : "تشغيل الأغنية");
    musicIcon.textContent = isPlaying ? "Ⅱ" : "▶";
    musicBars.classList.toggle("is-playing", isPlaying);
    musicToggle.closest(".music-widget").classList.toggle("is-playing", isPlaying);
    musicStatus.textContent = isPlaying ? "الأغنية تعمل" : "الأغنية متوقفة";
  }

  async function playMusic() {
    try {
      await audio.play();
      setMusicPlaying(true);
      return true;
    } catch (error) {
      setMusicPlaying(false);
      if (error && error.name === "NotAllowedError") {
        musicStatus.textContent = "اضغطي تشغيل لبدء الأغنية";
      } else {
        musicStatus.textContent = "تعذّر تحميل الأغنية";
      }
      return false;
    }
  }

  function tryStartMusic() {
    if (!savedState.musicPausedByUser) {
      void playMusic();
    }
  }

  function handleFirstInteraction(event) {
    if (firstInteractionHandled) return;
    if (!lockScreen.hidden && lockScreen.contains(event.target)) return;
    markFirstInteractionHandled();
    if (!musicToggle.contains(event.target)) tryStartMusic();
  }

  document.addEventListener("pointerdown", handleFirstInteraction, true);
  document.addEventListener("keydown", handleFirstInteraction, true);

  musicToggle.addEventListener("click", async () => {
    if (audio.paused) {
      const started = await playMusic();
      if (started) saveState({ musicPausedByUser: false });
    } else {
      audio.pause();
      setMusicPlaying(false);
      saveState({ musicPausedByUser: true });
    }
  });

  audio.addEventListener("pause", () => setMusicPlaying(false));
  audio.addEventListener("play", () => setMusicPlaying(true));
  audio.addEventListener("error", () => {
    setMusicPlaying(false);
    musicStatus.textContent = "تعذّر تحميل الأغنية";
  });

  envelopeToggle.addEventListener("click", () => {
    const isOpen = envelopeToggle.getAttribute("aria-expanded") === "true";
    envelopeToggle.setAttribute("aria-expanded", String(!isOpen));
    letterPanel.hidden = isOpen;
    envelopeAction.textContent = isOpen ? "افتحي الظرف" : "اقفلي الظرف";
    saveState({ envelopeOpened: !isOpen });
  });

  if (savedState.envelopeOpened) {
    envelopeToggle.setAttribute("aria-expanded", "true");
    letterPanel.hidden = false;
    envelopeAction.textContent = "اقفلي الظرف";
  }

  function launchConfetti() {
    const fragment = document.createDocumentFragment();
    for (let index = 0; index < 36; index += 1) {
      const piece = document.createElement("span");
      piece.className = "confetti-piece";
      piece.style.left = `${Math.random() * 100}%`;
      piece.style.backgroundColor = confettiColors[index % confettiColors.length];
      piece.style.setProperty("--drift", `${Math.round(Math.random() * 140 - 70)}px`);
      piece.style.animationDelay = `${Math.random() * 450}ms`;
      fragment.appendChild(piece);
    }
    confettiLayer.replaceChildren(fragment);
    window.setTimeout(() => confettiLayer.replaceChildren(), 3200);
  }

  let countdownActive = false;
  let candleTimer;
  celebrateButton.addEventListener("click", async () => {
    if (countdownActive) return;
    countdownActive = true;
    celebrateButton.disabled = true;
    window.clearTimeout(candleTimer);
    celebrateCard.classList.remove("candles-out", "is-celebrating");
    celebrationMessage.textContent = "";

    for (let number = 3; number > 0; number -= 1) {
      countdown.textContent = String(number);
      await new Promise((resolve) => window.setTimeout(resolve, 750));
    }

    countdown.textContent = "🤎";
    celebrateCard.classList.add("is-celebrating");
    celebrationMessage.textContent = "كل سنة وإنتِ طيبة يا سمسمتي 🤎";
    saveState({ celebrated: true });
    launchConfetti();
    candleTimer = window.setTimeout(() => celebrateCard.classList.add("candles-out"), 4200);
    celebrateButton.disabled = false;
    celebrateButton.textContent = "احتفلي مرة تانية";
    countdownActive = false;
  });

  if (savedState.celebrated) {
    countdown.textContent = "🤎";
    celebrateCard.classList.add("is-celebrating", "candles-out");
    celebrationMessage.textContent = "كل سنة وإنتِ طيبة يا سمسمتي 🤎";
    celebrateButton.textContent = "احتفلي مرة تانية";
  }
})();
