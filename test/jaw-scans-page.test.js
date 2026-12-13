"use strict";

var fs = require("fs");
var path = require("path");
var assert = require("assert");

var ROOT = path.join(__dirname, "..");
var scans = fs.readFileSync(
  path.join(ROOT, "jaw-surgery-journey/scans/index.html"),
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
  assert.doesNotMatch(scans, /fever/i);
  assert.doesNotMatch(scans, /temperature/i);
});

test("no em dashes in scans copy", function () {
  assert.doesNotMatch(scans, /\u2014/);
});

test("clinic number is 604-371-0578 for call and text", function () {
  assert.match(scans, /tel:\+16043710578/);
  assert.match(scans, /sms:\+16043710578/);
  assert.match(scans, /Call office/);
  assert.match(scans, /Text us/);
  assert.doesNotMatch(scans, /778-891-3892/);
});

test("approved title and intros are present", function () {
  assert.match(scans, /What to expect:/);
  assert.match(scans, /These scans help us plan your surgery/);
  assert.match(scans, /Help them arrive ready for scans/);
  assert.match(scans, /You are coming in for pre-operative scans, not for surgery/);
  assert.match(scans, /This is a planning visit at the Langley clinic, not surgery day/);
});

test("after-scans callout and no-orthodontic-changes rule", function () {
  assert.match(scans, /After your scans/);
  assert.match(scans, /no orthodontic changes after your scans/i);
  assert.match(scans, /no new brackets or hooks/);
});

test("photos are local BC images with credits and no repeat src", function () {
  assert.match(scans, /photo-fog/);
  assert.match(scans, /photo-bedford/);
  assert.match(scans, /Fog Lake/);
  assert.match(scans, /Bedford Channel/);
  assert.doesNotMatch(scans, /stawamus-chief|photo-howe|photo-lynn|photo-brohm|photo-cypress|photo-chief/);
});

test("journey scans step links here and page links back", function () {
  assert.match(journey, /href="scans\/">What to expect: Scans/);
  assert.match(scans, /href="\.\.\/">Your Jaw Surgery Journey/);
});

test("patient helper toggle exists", function () {
  assert.match(scans, /data-role="patient"/);
  assert.match(scans, /data-role="helper"/);
});

test("What to bring section is gone; Before you come list stays", function () {
  assert.doesNotMatch(scans, /What to bring/);
  assert.doesNotMatch(scans, /BC Services Card \(Care Card\)/);
  assert.doesNotMatch(scans, /parent or guardian is welcome/);
  assert.match(scans, /Wear or bring your retainer, splint or aligners if you use them/);
  assert.match(scans, /Remove all piercings before you arrive/);
});

console.log(n + " tests");
