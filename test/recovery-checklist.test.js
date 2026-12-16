"use strict";

var fs = require("fs");
var path = require("path");
var assert = require("assert");

var ROOT = path.join(__dirname, "..");
var html = fs.readFileSync(
  path.join(ROOT, "jaw-surgery-journey/recovery-checklist/index.html"),
  "utf8"
);
var journey = fs.readFileSync(
  path.join(ROOT, "jaw-surgery-journey/index.html"),
  "utf8"
);
var scans = fs.readFileSync(
  path.join(ROOT, "jaw-surgery-journey/scans/index.html"),
  "utf8"
);
var fluids = fs.readFileSync(
  path.join(ROOT, "jaw-surgery-journey/fluids/index.html"),
  "utf8"
);

var n = 0;
function test(name, fn) {
  n += 1;
  fn();
  console.log("ok " + n + " " + name);
}

test("page is self-contained with clinic phone 604-371-0578", function () {
  assert.match(html, /Recovery Checklist \| Langley OMS/);
  assert.match(html, /PHONE_TEL = '\+16043710578'/);
  assert.match(html, /PHONE_DISPLAY = '\(604\) 371-0578'/);
  assert.doesNotMatch(html, /778-891-3892/);
});

test("no default patient name or preset times", function () {
  assert.match(html, /name: '', note: ''/);
  assert.match(html, /painStart: null, lastPain: 1/);
  assert.match(html, /abxStart: null/);
  assert.doesNotMatch(html, /Josenni|patientName/i);
  assert.match(html, /placeholder: 'Sarah K\.'/);
});

test("defaults and URL params are present", function () {
  assert.match(html, /Tylenol with Codeine/);
  assert.match(html, /Ibuprofen/);
  assert.match(html, /Amoxicillin/);
  assert.match(html, /Azithromycin/);
  assert.match(html, /ABX_CHIPS = \['Amoxicillin', 'Azithromycin'\]/);
  assert.doesNotMatch(html, /'Clindamycin'|'Cephalexin'/);
  assert.match(html, /DEFAULT_PAIN_EVERY = 180/);
  assert.match(html, /DEFAULT_ABX_EVERY = 480/);
  assert.match(html, /Azithromycin elixir: first dose \(double dose\)/);
  assert.match(html, /Azithromycin elixir: daily dose \(single dose\)/);
  assert.match(html, /Take once a day at the same time until the bottle is finished\./);
  assert.match(html, /Was that last dose the first dose \(a double dose\), or a daily dose\?/);
  assert.match(html, /localStorage/);
  assert.match(html, /langleyOMS\.rx\.v2/);
  ["name", "abx", "abxStart", "painStart", "pain1", "pain2", "lastPain", "painEvery", "abxEvery", "abxLast", "hydration", "note"].forEach(function (k) {
    assert.match(html, new RegExp("'" + k + "'"));
  });
});

test("journey and scans pages are not linked to this checklist", function () {
  assert.doesNotMatch(journey, /recovery-checklist/);
  assert.doesNotMatch(scans, /recovery-checklist/);
});

test("checklist loads the clinic fluid logger", function () {
  assert.match(html, /fluids\/fluids\.js/);
  assert.match(html, /fluids\/config\.js/);
  assert.match(html, /Clinic fluid log/);
  assert.match(html, /data-fluid-tracker/);
  assert.match(html, /Drink 10cc of any fluid, 15 times this hour/);
});

test("fluids page matches the checklist look and keeps its URL", function () {
  assert.match(fluids, /recovery-look\.css/);
  assert.match(fluids, /data-fluid-tracker/);
  assert.match(fluids, /data-fluid-mark="drop"/);
  assert.match(fluids, /Drink 10cc of any fluid, 15 times this hour/);
  assert.match(fluids, /recovery-checklist\//);
  assert.doesNotMatch(fluids, /theme\.css/);
  assert.doesNotMatch(fluids, /\u2014/);
});

console.log(n + " tests");
