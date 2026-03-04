const slider = document.getElementById("speedSlider");
const input = document.getElementById("speedInput");
const resetBtn = document.getElementById("resetBtn");
// const turboToggle = document.getElementById("turboAdsToggle");

const DEFAULT_STATE = {
  speed: 1,
  turboAdds: false
};

function getState() {
  return new Promise(resolve => {
    chrome.storage.sync.get(DEFAULT_STATE, resolve);
  });
}

function setState(partial) {
  return new Promise(resolve => {
    chrome.storage.sync.set(partial, resolve);
  });
}

// Send speed update to content script and update local state
function setSpeed(speed) {
  setState({ speed });

  syncUI(speed);
  sendMessage({ type: "SET_SPEED", value: speed });
}

function syncUI(value) {
  slider.value = value;
  input.value = value;
  updateActivePreset(parseFloat(value));
}

function updateActivePreset(speed) {
  document.querySelectorAll(".preset-btn").forEach(btn => {
    btn.classList.remove("active");
    if (parseFloat(btn.dataset.speed) === speed) {
      btn.classList.add("active");
    }
  });
}

function updateVideoCount(count) {
  const videoCountEl = document.getElementById("videoCount");
  if (videoCountEl) videoCountEl.textContent = count;
}


function getActiveTab() {
  return new Promise((resolve) => {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      resolve(tabs[0]);
    });
  });
}

// Event listeners
resetBtn.addEventListener("click", () => {
  syncUI(1);
  
  sendMessage({ type: "RESET_SPEED" });
  setState({ speed: 1 });
});

slider.addEventListener("input", (e) => {
  const value = parseFloat(e.target.value);
  
  if (!Number.isFinite(value)) return;

  setSpeed(value);
});

input.addEventListener("input", (e) => {
  let value = parseFloat(e.target.value);

  if (!Number.isFinite(value)) return;

  setSpeed(Math.min(4, Math.max(0.25, value)));
});

input.addEventListener("input", (e) => {
  let value = parseFloat(e.target.value);

  if (!Number.isFinite(value)) return;

  setSpeed(Math.min(4, Math.max(0.25, value)));
});

// turboToggle.addEventListener("change", () => {
//   sendMessage({
//     type: "UPDATE_TURBO_ADS",
//     enabled: turboToggle.checked
//   });

//   setState({ turboAdds: turboToggle.checked });
// });

document.querySelectorAll(".preset-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    setSpeed(parseFloat(btn.dataset.speed));
  });
});

speedInput.addEventListener("input", () => {
  setSpeed(parseFloat(speedInput.value));
});

speedSlider.addEventListener("input", () => {
  setSpeed(parseFloat(speedSlider.value));
});

// Initialize popup with current state and video count
getState().then(state => {
  syncUI(state.speed);
  // turboToggle.checked = state.turboAdds;
});

// Load saved speed from storage and apply to UI
chrome.storage.sync.get(["speed"], (result) => {
  syncUI(Number.isFinite(result.speed) ? result.speed : 1);
});

async function fetchVideoCount() {
  const tab = await getActiveTab();
  if (!tab?.id || !tab.url.includes("youtube.com/watch")) {
    updateVideoCount(0);
    return;
  }

  chrome.tabs.sendMessage(tab.id, { type: "GET_VIDEO_COUNT" }, (response) => {
    updateVideoCount(response?.count ?? 0);
  });
}

// Listen for messages from content script to update video count in real-time
async function sendMessage(message) {
  const tab = await getActiveTab();

  if (!tab?.id) return;
  
  return await chrome.tabs.sendMessage(tab.id, message)
    .then(response => {
      return response;
    }).catch(err => {
      console.warn("Error sending message to content script:", err);
    });
}

document.addEventListener("DOMContentLoaded", async () => {
  const state = await getState();

  syncUI(state.speed);
  fetchVideoCount();
  // turboToggle.checked = state.turboAdds;
});
