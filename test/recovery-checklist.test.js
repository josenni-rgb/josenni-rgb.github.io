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
var hub = fs.readFileSync(
  path.join(ROOT, "journeys/index.html"),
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

test("setup asks for start times and auto-builds a timeline", function () {
  assert.match(html, /Enter the time you started each medicine\. The rest of the day fills in for you\./);
  assert.match(html, /id: 'start-times'/);
  assert.match(html, /Time you started your pain medicine/);
  assert.match(html, /Time you started your antibiotic/);
  assert.match(html, /Your timeline will appear here as soon as you enter a start time/);
  assert.match(html, /Plug in the time you started each medicine/);
  assert.doesNotMatch(html, /Enter the last time you took each medicine/);
  assert.doesNotMatch(html, /Time of that last dose/);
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
  assert.match(
    html,
    /Stay ahead of the pain\. Take your pain medicine on schedule, even if you are not in pain\. Keep taking it this way until your first follow-up visit\./
  );
  assert.match(html, /pain-callout/);
  assert.match(html, /localStorage/);
  assert.match(html, /langleyOMS\.rx\.v2/);
  ["name", "abx", "abxStart", "painStart", "pain1", "pain2", "lastPain", "painEvery", "abxEvery", "abxLast", "hydration", "note"].forEach(function (k) {
    assert.match(html, new RegExp("'" + k + "'"));
  });
});

test("journey recovery points to the checklist with a Click here cue", function () {
  assert.match(journey, /href="recovery-checklist\/#start-times"/);
  assert.match(journey, /rx-go-label">Recovery Checklist/);
  assert.match(journey, /rx-go-label">Your Jaw Surgery Checklist/);
  assert.match(journey, /rx-go-label">Jaw surgery checklist/);
  assert.match(journey, /rx-go-cue">Click here/);
  assert.match(journey, /rx-go-featured/);
  assert.doesNotMatch(journey, /href="\.\.\/">Your Jaw Surgery Checklist/);
  assert.doesNotMatch(journey, /href="\.\.\/">Jaw surgery checklist/);
  assert.doesNotMatch(scans, /recovery-checklist/);
});

test("surgery day and recovery views do not embed the fluid tracker", function () {
  assert.doesNotMatch(journey, /data-fluid-tracker/);
  assert.doesNotMatch(journey, /id="fluid-title"/);
  assert.doesNotMatch(journey, /fluids\/fluids\.js/);
});

test("journeys hub points to the checklist with a Click here cue", function () {
  assert.match(hub, /href="\.\.\/jaw-surgery-journey\/recovery-checklist\/"/);
  assert.match(hub, /rx-go-label">Recovery Checklist/);
  assert.match(hub, /rx-go-cue">Click here/);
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
  assert.match(fluids, /rx-go-label">Recovery Checklist/);
  assert.match(fluids, /rx-go-cue">Click here/);
  assert.doesNotMatch(fluids, /theme\.css/);
  assert.doesNotMatch(fluids, /\u2014/);
});

console.log(n + " tests");
