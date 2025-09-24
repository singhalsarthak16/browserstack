const express = require("express");
const { spawn, exec } = require("child_process");
const fs = require("fs").promises;
const validateBrowser = require("../middlewares/validateBrowser");

const router = express.Router();

// --- ENDPOINTS ---

// Start Browser
router.get("/start", validateBrowser, (req, res) => {
  const { url } = req.query;
  if (!url) {
    return res.status(400).send('Error: Missing "url" parameter.');
  }

  const { startCommand, startArgs } = req.browserConfig;
  const browser = req.query.browser;

  try {
    let browserProcess;

    if (process.platform === "win32") {
      browserProcess = spawn("cmd.exe", ["/c", "start", startCommand, url], {
        detached: true,
        stdio: "ignore",
      });
    } else {
      browserProcess = spawn(startCommand, [...startArgs, url], {
        detached: true,
        stdio: "ignore",
      });
    }

    browserProcess.unref();
    res.send(`Successfully started ${browser} with URL: ${url}`);
  } catch (error) {
    res.status(500).send(`Error starting browser: ${error.message}`);
  }
});

// Stop Browser
router.get("/stop", validateBrowser, (req, res) => {
  const { processName } = req.browserConfig;
  const isWindows = process.platform === "win32";
  const command = isWindows
    ? `taskkill /IM ${processName} /F`
    : `killall "${processName}"`;

  exec(command, (error, stdout, stderr) => {
    if (error) {
      if (error.code === 128 || error.code === 1) {
        return res.send(`${req.query.browser} was not running.`);
      }
      return res.status(500).send(`Error stopping browser: ${stderr}`);
    }
    res.send(`Successfully stopped ${req.query.browser}.`);
  });
});

// Cleanup Browser Data
router.get("/cleanup", validateBrowser, (req, res) => {
  const { profilePath, processName } = req.browserConfig;
  const isWindows = process.platform === "win32";
  const checkCommand = isWindows
    ? `tasklist | findstr ${processName}`
    : `pgrep "${processName}"`;

  exec(checkCommand, async (error) => {
    if (!error) {
      return res
        .status(409)
        .send(
          `Error: Cannot clean up while ${req.query.browser} is still running. Please stop it first.`
        );
    }

    try {
      console.log(`WARNING: Deleting profile data at: ${profilePath}`);
      await fs.rm(profilePath, { recursive: true, force: true });
      res.send(`Successfully cleaned up browsing data for ${req.query.browser}.`);
    } catch (cleanupError) {
      res.status(500).send(`Error during cleanup: ${cleanupError.message}`);
    }
  });
});

// Get Current URL (macOS only)
router.get("/geturl", validateBrowser, (req, res) => {
  if (process.platform !== "darwin") {
    return res
      .status(501)
      .send("Error: The /geturl endpoint is only supported on macOS.");
  }

  const browserName =
    req.query.browser === "chrome" ? "Google Chrome" : "Firefox";
  const script = `tell application "${browserName}" to get URL of active tab of front window`;

  exec(`osascript -e '${script}'`, (error, stdout, stderr) => {
    if (error) {
      return res.status(500).send(`Error getting URL: ${stderr}`);
    }
    res.send(stdout.trim());
  });
});

module.exports = router;
