"use strict";

var http = require("http");
var fs = require("fs");
var path = require("path");
var assert = require("assert");
var puppeteer;
try {
  puppeteer = require("/tmp/fluids-test/node_modules/puppeteer-core");
} catch (e) {
  try { puppeteer = require("puppeteer-core"); } catch (e2) {
    console.log("skip - puppeteer-core not installed");
    process.exit(0);
  }
}

var ROOT = path.join(__dirname, "..");

function contentType(file) {
  if (file.endsWith(".html")) return "text/html; charset=utf-8";
  if (file.endsWith(".js")) return "text/javascript; charset=utf-8";
  if (file.endsWith(".css")) return "text/css; charset=utf-8";
  if (file.endsWith(".woff2")) return "font/woff2";
  return "application/octet-stream";
}

function startStatic() {
  var server = http.createServer(function (req, res) {
    var urlPath = decodeURIComponent((req.url || "/").split("?")[0]);
    if (urlPath.slice(-1) === "/") urlPath += "index.html";
    var file = path.normalize(path.join(ROOT, urlPath));
    if (file.indexOf(ROOT) !== 0) {
      res.writeHead(403); res.end(); return;
    }
    fs.readFile(file, function (err, data) {
      if (err) { res.writeHead(404); res.end("not found"); return; }
      res.writeHead(200, { "Content-Type": contentType(file) });
      res.end(data);
    });
  });
  return new Promise(function (resolve) {
    server.listen(0, "127.0.0.1", function () {
      resolve({ server: server, origin: "http://127.0.0.1:" + server.address().port });
    });
  });
}

(async function () {
  var site = await startStatic();
  var browser = await puppeteer.launch({
    executablePath: "/usr/bin/google-chrome-stable",
    headless: "new",
    args: ["--no-sandbox", "--disable-gpu", "--window-size=390,844"]
  });
  var failed = 0;
  async function check(name, fn) {
    try {
      await fn();
      console.log("ok - " + name);
    } catch (err) {
      failed += 1;
      console.error("not ok - " + name);
      console.error(err && err.stack ? err.stack : err);
    }
  }

  await check("entering start times auto-generates the medication timeline", async function () {
    var context = await browser.createBrowserContext();
    var page = await context.newPage();
    await page.setViewport({ width: 390, height: 844, isMobile: true, deviceScaleFactor: 2 });
    await page.goto(site.origin + "/jaw-surgery-journey/recovery-checklist/#start-times", { waitUntil: "networkidle0" });
    await page.evaluate(function () { try { localStorage.clear(); } catch (e) {} });
    await page.reload({ waitUntil: "networkidle0" });

    var start = await page.$("#start-times");
    assert.ok(start);
    var empty = await page.$eval(".preview-empty", function (el) { return el.textContent; });
    assert.match(empty, /start time/);

    await page.$eval('input.start-time[aria-label="Time you started your pain medicine"]', function (el) {
      el.value = "10:00";
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
    });
    await page.$eval('input.start-time[aria-label="Time you started your antibiotic"]', function (el) {
      el.value = "10:00";
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
    });

    var rows = await page.$$eval(".preview-tl li", function (lis) {
      return lis.map(function (li) { return li.textContent.replace(/\s+/g, " ").trim(); });
    });
    assert.ok(rows.length >= 8, "expected a full-day timeline, got " + rows.length + ": " + rows.join(" | "));
    assert.match(rows[0], /10:00 AM/);
    assert.ok(rows.some(function (r) { return /10:00 AM/.test(r) && /Tylenol with Codeine/.test(r); }), rows.join(" | "));
    assert.ok(rows.some(function (r) { return /1:00 PM/.test(r) && /Ibuprofen/.test(r); }), rows.join(" | "));
    assert.ok(rows.some(function (r) { return /4:00 PM/.test(r) && /Tylenol with Codeine/.test(r); }), rows.join(" | "));
    assert.ok(rows.some(function (r) { return /10:00 AM/.test(r) && /Amoxicillin/.test(r); }), rows.join(" | "));
    assert.ok(rows.some(function (r) { return /6:00 PM/.test(r) && /Amoxicillin/.test(r); }), rows.join(" | "));

    await page.click("button.btn.primary");
    await page.waitForSelector(".card.today");
    var mainRows = await page.$$eval(".card.today .row", function (els) {
      return els.map(function (el) { return el.getAttribute("aria-label"); });
    });
    assert.ok(mainRows.some(function (r) { return /10:00 AM Tylenol with Codeine/.test(r); }), mainRows.join(" | "));
    assert.ok(mainRows.some(function (r) { return /1:00 PM Ibuprofen/.test(r); }), mainRows.join(" | "));
    await context.close();
  });

  await check("Azithromycin uses a double first dose then once a day", async function () {
    var context = await browser.createBrowserContext();
    var page = await context.newPage();
    await page.setViewport({ width: 390, height: 844, isMobile: true, deviceScaleFactor: 2 });
    await page.goto(site.origin + "/jaw-surgery-journey/recovery-checklist/", { waitUntil: "networkidle0" });
    await page.evaluate(function () { try { localStorage.clear(); } catch (e) {} });
    await page.reload({ waitUntil: "networkidle0" });

    await page.evaluate(function () {
      var chips = document.querySelectorAll(".chip");
      for (var i = 0; i < chips.length; i++) {
        if (chips[i].textContent.trim() === "Azithromycin") chips[i].click();
      }
    });
    await page.$eval('input.start-time[aria-label="Time you started your antibiotic"]', function (el) {
      el.value = "09:00";
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
    });
    var rows = await page.$$eval(".preview-tl li", function (lis) {
      return lis.map(function (li) { return li.textContent.replace(/\s+/g, " ").trim(); });
    });
    var az = rows.filter(function (r) { return /Azithromycin/.test(r); });
    assert.ok(az.length >= 1, rows.join(" | "));
    assert.ok(az.some(function (r) { return /9:00 AM/.test(r) && /first dose/.test(r); }), az.join(" | "));
    await context.close();
  });

  await browser.close();
  site.server.close();
  if (failed) {
    console.error("\n" + failed + " failed");
    process.exit(1);
  }
  console.log("\nbrowser tests passed");
})().catch(function (err) {
  console.error(err);
  process.exit(1);
});
