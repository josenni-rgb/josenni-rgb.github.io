"use strict";

var fs = require("fs");
var path = require("path");
var assert = require("assert");

var ROOT = path.join(__dirname, "..");
var html = fs.readFileSync(
  path.join(ROOT, "jaw-surgery-journey/index.html"),
  "utf8"
);
var css = fs.readFileSync(
  path.join(ROOT, "jaw-surgery-journey/theme.css"),
  "utf8"
);

var n = 0;
function test(name, fn) {
  n += 1;
  fn();
  console.log("ok " + n + " " + name);
}

test("no surgery length wording", function () {
  assert.doesNotMatch(html, /1\.5/);
  assert.doesNotMatch(html, /1\.5–2/);
  assert.doesNotMatch(html, /under general anaesthetic/i);
  assert.doesNotMatch(html, /Surgery takes about/i);
});

test("no YES-DATE or say-yes phrasing", function () {
  assert.doesNotMatch(html, /YES\s*[–-]\s*\[DATE\]/);
  assert.doesNotMatch(html, /say yes/i);
  assert.doesNotMatch(html, /saying yes/i);
  assert.doesNotMatch(html, /reply as soon as you can/i);
});

test("stage 03 intro is dates only", function () {
  assert.match(html, /Dates come out about 3–4 weeks before surgery\./);
});

test("jobs line does not say yes", function () {
  assert.match(html, /Before surgery, these are your jobs and deadlines\./);
  assert.doesNotMatch(html, /Return the Final Prep checklist/);
  assert.doesNotMatch(html, /within 1 week of saying yes/i);
});

test("path graphic section is gone", function () {
  assert.doesNotMatch(html, /id="path-title"/);
  assert.doesNotMatch(html, /The path · consult to recovery/i);
  assert.doesNotMatch(html, /class="path wrap"/);
});

test("Stawamus Chief photo block is gone", function () {
  assert.doesNotMatch(html, /stawamus-chief/i);
  assert.doesNotMatch(html, /Surgery day · hospital admission/);
});

test("credits list only photos still shown", function () {
  assert.match(html, /Howe Sound/);
  assert.match(html, /Cypress Provincial Park/);
  assert.match(html, /Fog Lake/);
  assert.match(html, /Lynn Canyon Suspension Bridge/);
  assert.match(html, /Brohm Lake/);
  assert.match(html, /Bedford Channel/);
  assert.doesNotMatch(html, /Stawamus Chief/);
});

test("stage query params and checklist still present", function () {
  assert.match(html, /after-consult/);
  assert.match(html, /pre-op/);
  assert.match(html, /surgery/);
  assert.match(html, /recovery/);
  assert.match(html, /has-date-only/);
  assert.match(html, /Your Jaw Surgery Checklist/);
  assert.match(html, /href="recovery-checklist\/#start-times"/);
  assert.doesNotMatch(html, /href="\.\.\/">Your Jaw Surgery Checklist/);
  assert.doesNotMatch(html, /href="\.\.\/">Jaw surgery checklist/);
  assert.match(html, /tel:\+16043710578/);
  assert.match(html, /main admissions desk/);
});

test("consult ortho stat uses ready-for-surgery label", function () {
  assert.match(html, /<p class="num">3–6<\/p><p class="lbl">Months from when you are ready for surgery<\/p>/);
  assert.doesNotMatch(html, /<p class="lbl">Months after surgery<\/p>/);
});

test("surgery day and recovery lock hide the stats map and jump nav", function () {
  assert.match(css, /html\.stage-lock\[data-open-stage="date"\] \.overview/);
  assert.match(css, /html\.stage-lock\[data-open-stage="recovery"\] \.overview/);
  assert.match(css, /html\.stage-lock\[data-open-stage="date"\] \.jump/);
  assert.match(css, /html\.stage-lock\[data-open-stage="recovery"\] \.jump/);
  assert.match(css, /html\.js\.stage-lock\[data-open-stage="recovery"\] \.jump/);
  assert.match(html, /class="overview"/);
  assert.match(html, /class="jump no-print"/);
  assert.match(html, /Stages on this path/);
});

test("Day 0 UBC copy kept without duration", function () {
  assert.match(
    html,
    /Go to the <strong>main admissions desk<\/strong> and arrive on time\. You stay one night\. Discharge is around 10–11 AM/
  );
});

console.log(n + " tests");
