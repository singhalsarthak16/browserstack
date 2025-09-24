const path = require("path");
const os = require("os");

function getBrowserConfig(browser) {
  const platform = process.platform;
  const home = os.homedir();

  const configs = {
    chrome: {
      win32: {
        browser: "chrome",
        startCommand: "chrome.exe",
        startArgs: ["--new-window"],
        processName: "chrome.exe",
        profilePath: path.join(home, "AppData", "Local", "Google", "Chrome", "User Data", "Default"),
      }
    },
    firefox: {
      win32: {
        browser: "firefox",
        startCommand: "firefox.exe",
        startArgs: ["-new-window"],
        processName: "firefox.exe",
        profilePath: path.join(home, "AppData", "Roaming", "Mozilla", "Firefox", "Profiles"),
      }
    },
  };

  return configs[browser]?.[platform] || null;
}

module.exports = { getBrowserConfig };
