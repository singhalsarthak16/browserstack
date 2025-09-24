const { getBrowserConfig } = require("../utils/browser-profiles");

function validateBrowser(req, res, next) {
  const { browser } = req.query;
  if (!browser || (browser !== "chrome" && browser !== "firefox")) {
    return res
      .status(400)
      .send('Error: Invalid or missing "browser" parameter. Use "chrome" or "firefox".');
  }
  req.browserConfig = getBrowserConfig(browser);
  if (!req.browserConfig) {
    return res
      .status(501)
      .send(`Error: The current OS (${process.platform}) is not supported for ${browser}.`);
  }
  next();
}

module.exports = validateBrowser;
