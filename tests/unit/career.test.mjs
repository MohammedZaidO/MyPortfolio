// Career block (content/career.json → contact chapter): hidden slots stay hidden until published.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { render } from "../../tools/build.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const base = JSON.parse(readFileSync(resolve(root, "content/career.json"), "utf8"));
const c = { projects: [] };
const out = k => render("<!-- gen:career --><!-- /gen:career -->", c, { repos: {} }, k);
const clone = () => structuredClone(base);

test("committed career data shows no CV, email or internship", () => {
  const html = out(base);
  assert.match(html, /60-second brief/);
  assert.doesNotMatch(html, /mailto:|download|Internship/);
});

test("CV and email appear only once published with a valid value", () => {
  const k = clone();
  k.resume.href = "assets/Mohammed-Zaid-CV.pdf";
  k.email.address = "name@example.com";
  assert.doesNotMatch(out(k), /mailto:|download/, "unpublished stays hidden");
  k.resume.published = k.email.published = true;
  const html = out(k);
  assert.match(html, /href="\.\/assets\/Mohammed-Zaid-CV\.pdf" download>Download CV \(PDF\)/);
  assert.match(html, /href="mailto:name@example\.com"/);
  assert.match(html, /60-second brief/);
});

test("invalid CV paths and addresses are refused", () => {
  const k = clone();
  k.resume = { href: "https://elsewhere.example/cv.pdf", published: true };
  k.email = { address: "not an address", published: true };
  assert.doesNotMatch(out(k), /mailto:|download/);
});

test("internship renders only when published with details", () => {
  const k = clone();
  Object.assign(k.experience[0], { org: "Example Co", period: "2026", text: "Scope", published: true });
  assert.match(out(k), /Experience[\s\S]*Internship[\s\S]*Example Co/);
});
