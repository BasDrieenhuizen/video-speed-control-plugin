let currentSpeed = 1;
let turboAdsEnabled = true;
let adModeActive = false;
let previousMutedState = false;
let previousSpeed = 1;

// Utility functions
function isValidSpeed(speed) {
  return Number.isFinite(speed) && speed > 0;
}

function clampSpeed(speed) {
  if (!isValidSpeed(speed)) return 1;
  return Math.min(16, Math.max(0.25, speed));
}

function shouldActivateTurbo(adPlaying, turboEnabled, adModeActive) {
  return adPlaying && turboEnabled && !adModeActive;
}

function shouldDeactivateTurbo(adPlaying, adModeActive) {
  return !adPlaying && adModeActive;
}

function getDomain() {
  return window.location.hostname;
}

function getVideos() {
  return document.querySelectorAll("video");
}

function isYouTube() {
  return location.hostname.includes("youtube.com");
}

function isAdPlaying() {
  const player = document.querySelector("#movie_player");
  return player?.classList.contains("ad-showing");
}

function clickSkipButton() {
  const skipBtn = document.querySelector(
    ".ad-skip-button, .ad-skip-button-modern"
  );
  if (skipBtn) skipBtn.click();
}

// Core functions
function applySpeed(speed) {
  if (!Number.isFinite(speed) || speed <= 0) return;

  getVideos().forEach(video => {
    try {
      video.playbackRate = speed;
    } catch (e) {}
  });
}

function loadSpeed() {
  const domain = getDomain();

  chrome.storage.sync.get(["globalSpeed", "siteSpeeds"], (result) => {
    const siteSpeeds = result.siteSpeeds || {};
    currentSpeed = siteSpeeds[domain] ?? result.globalSpeed ?? 1;

    applySpeed(currentSpeed);
  });
}

function saveSpeed(speed, perSite) {
  if (!Number.isFinite(speed) || speed <= 0) return;

  const domain = getDomain();

  chrome.storage.sync.get(["siteSpeeds"], (result) => {
    const siteSpeeds = result.siteSpeeds || {};

    if (perSite) {
      siteSpeeds[domain] = speed;
      chrome.storage.sync.set({ siteSpeeds });
    } else {
      chrome.storage.sync.set({ globalSpeed: speed });
    }
  });
}

function handleAds() {
  if (!turboAdsEnabled || !isYouTube()) return;

  const video = document.querySelector("video");
  if (!video) return;

  const adPlaying = isAdPlaying();

  if (adPlaying && !adModeActive) {
    adModeActive = true;
    previousMutedState = video.muted;
    previousSpeed = video.playbackRate;

    video.muted = true;
    video.playbackRate = 10;
  }

  if (adPlaying) {
    clickSkipButton();
  }

  if (!adPlaying && adModeActive) {
    adModeActive = false;

    video.muted = previousMutedState;
    video.playbackRate =
      Number.isFinite(previousSpeed) && previousSpeed > 0
        ? previousSpeed
        : 1;
  }
}

function initYouTubeObserver() {
  if (!isYouTube()) return;

  const player = document.querySelector("#movie_player");
  if (!player) return;

  const observer = new MutationObserver(handleAds);

  observer.observe(player, {
    attributes: true,
    attributeFilter: ["class"]
  });
}

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === "GET_VIDEO_COUNT") {
    const videos = document.querySelectorAll("video");
    sendResponse({ count: videos.length });
    return;
  }

  switch (msg.type) {
    case "GET_SPEED": {
      const video = document.querySelector("video");
      if (!video) return sendResponse({ success: false });

      return sendResponse({
        success: true,
        speed: video.playbackRate
      });
    }

    case "SET_SPEED": {
      if (!Number.isFinite(msg.value) || msg.value <= 0)
        return sendResponse({ success: false });

      currentSpeed = msg.value;
      applySpeed(currentSpeed);
      saveSpeed(currentSpeed, msg.perSite);
      return sendResponse({ success: true });
    }

    case "RESET_SPEED": {
      currentSpeed = 1;
      applySpeed(1);
      saveSpeed(1, msg.perSite);
      return sendResponse({ success: true });
    }

    case "UPDATE_TURBO_ADS": {
      turboAdsEnabled = !!msg.enabled;
      chrome.storage.sync.set({ turboAdsEnabled });

      return sendResponse({ success: true });
    }

    case "GET_TURBO": {
      return sendResponse({ enabled: turboAdsEnabled });
    }
  }

  return true;
});

const domObserver = new MutationObserver(() => {
  applySpeed(currentSpeed);
  handleAds();
});

domObserver.observe(document.body, {
  childList: true,
  subtree: true
});

chrome.storage.sync.get(["turboAdsEnabled"], (result) => {
  turboAdsEnabled = result.turboAdsEnabled ?? true;
});

document.addEventListener("yt-navigate-finish", () => {
  setTimeout(initYouTubeObserver, 1000);
});

window.addEventListener("load", () => {
  loadSpeed();
  initYouTubeObserver();
});