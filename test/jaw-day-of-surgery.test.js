"use strict";

var fs = require("fs");
var path = require("path");
var assert = require("assert");

var ROOT = path.join(__dirname, "..");
var html = fs.readFileSync(
  path.join(ROOT, "jaw-surgery-journey/day-of-surgery/index.html"),
  "utf8"
);
var css = fs.readFileSync(
  path.join(ROOT, "jaw-surgery-journey/day-of-surgery/day-of-surgery.css"),
  "utf8"
);
var journey = fs.readFileSync(
  path.join(ROOT, "jaw-surgery-journey/index.html"),
  "utf8"
);

var n = 0;
function test(name, fn) {
  n += 1;
  fn();
  console.log("ok " + n + " " + name);
}

test("no fever or temperature wording", function () {
  assert.doesNotMatch(html, /fever/i);
  assert.doesNotMatch(html, /temperature/i);
  assert.doesNotMatch(css, /fever/i);
});

test("no em dashes in day-of-surgery copy", function () {
  assert.doesNotMatch(html, /\u2014/);
  assert.doesNotMatch(css, /\u2014/);
});

test("clinic number is 604-371-0578 for call and text", function () {
  assert.match(html, /tel:\+16043710578/);
  assert.match(html, /sms:\+16043710578/);
  assert.match(html, /Call office/);
  assert.match(html, /Text us/);
  assert.match(html, /Langley Oral &amp; Maxillofacial Surgery/);
  assert.doesNotMatch(html, /778-891-3892/);
});

test("warm heading and clinic reminders only", function () {
  assert.match(html, /Today's/);
  assert.match(html, /the day/);
  assert.match(html, /A few quick reminders for this morning/);
  assert.match(html, /Be punctual\. Arrive on time\./);
  assert.match(html, /Wear comfortable clothing\./);
  assert.match(html, /You don't need to bring your medications to the hospital\. Just make sure they're waiting for you when you get home\./);
  assert.match(html, /Before you leave the hospital, ask the nurse when you last had pain medication and what it was\./);
});

test("does not add extra medical instructions", function () {
  assert.doesNotMatch(html, /fast/i);
  assert.doesNotMatch(html, /midnight/i);
  assert.doesNotMatch(html, /ice pack/i);
  assert.doesNotMatch(html, /straw/i);
  assert.doesNotMatch(html, /admissions desk/i);
  assert.doesNotMatch(html, /health card/i);
  assert.doesNotMatch(html, /nothing to eat/i);
});

test("recovery and journey links", function () {
  assert.match(html, /href="\.\.\/\?stage=recovery">What to expect after surgery/);
  assert.match(html, /href="\.\.\/">Your Jaw Surgery Journey/);
  assert.match(journey, /href="day-of-surgery\/">Day of surgery reminders/);
});

test("photos are local BC images with credits", function () {
  assert.match(html, /photo-lynn/);
  assert.match(html, /photo-bedford/);
  assert.match(html, /Lynn Canyon/);
  assert.match(html, /Bedford Channel/);
});

test("page is self-contained with theme.css and no patient fields", function () {
  assert.match(html, /theme\.css/);
  assert.doesNotMatch(html, /localStorage/);
  assert.doesNotMatch(html, /data-fluid-name/);
  assert.doesNotMatch(html, /Sarah K/);
});

console.log(n + " tests");
