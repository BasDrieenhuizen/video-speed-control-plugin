chrome.commands.onCommand.addListener(async (command) => {
  if (command !== "toggle-3x-speed") return;

  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) return;

  chrome.tabs.sendMessage(tab.id, { 
    type: "TOGGLE_3X" 
  });
});

