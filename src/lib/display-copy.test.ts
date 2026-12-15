import test from "node:test";
import assert from "node:assert/strict";
import {
  cleanBullet,
  cleanBullets,
  cleanOverview,
  derivedSpecs,
  displayName,
  isModelRow,
  titleWithVariant,
} from "./display-copy.ts";

test("adds brand and product type, no duplicated capacity", () => {
  const name = displayName("Pigeon", "Titanium Hard Anodised", "Pressure Cookers", 1);
  assert.equal(name, "Pigeon Titanium Hard Anodised Pressure Cooker");
  assert.equal(
    titleWithVariant(name, "3 L"),
    "Pigeon Titanium Hard Anodised Pressure Cooker — 3 L",
  );
});

test("hyphenates jar counts and never appends (Standard)", () => {
  const name = displayName("Pigeon", "Orb 750W 3 Jar", "Mixer Grinders & Juicers", 1);
  assert.equal(name, "Pigeon Orb 750W 3-Jar Mixer Grinder");
  assert.equal(titleWithVariant(name, "Standard"), name);
});

test("drops a label the name already states", () => {
  assert.equal(
    titleWithVariant("Pigeon Evoke Kettle 1.8L", "1.8 L · Blue"),
    "Pigeon Evoke Kettle 1.8L — Blue",
  );
});

test("does not double the type or brand, and leaves other brands alone", () => {
  assert.equal(
    displayName("Pigeon", "Nutri Blender 600W 2 Jar", "Mixer Grinders & Juicers", 1),
    "Pigeon Nutri Blender 600W 2-Jar",
  );
  assert.equal(
    displayName("Pigeon", "Pigeon Magni 2-in-1 Volumizer", "Personal Care", 1),
    "Pigeon Magni 2-in-1 Volumizer",
  );
  assert.equal(displayName("Dubblin", "Venus Bowl", "Bowls", 1), "Venus Bowl");
});

test("Yera: prefixes the brand and pluralizes the trailing noun for sets", () => {
  assert.equal(displayName("Yera", "Venus Bowl", "Bowls", 1), "Yera Venus Bowl");
  assert.equal(displayName("Yera", "Omega Stackable Jar", "Jars", 2), "Yera Omega Stackable Jars");
  assert.equal(displayName("Yera", "Yera Comfort Mug/Cup", "Mugs", 1), "Yera Comfort Mug/Cup");
  assert.equal(
    displayName("Yera", "Comfort Mug/Cup", "Mugs", 2),
    "Yera Comfort Mugs/Cups",
  );
});

test("bullets: ABS upper-case, minor words lower-case, asterisk and Years fixed", () => {
  assert.equal(cleanBullet("Shock-Proof Abs Material"), "Shock-Proof ABS Material");
  assert.equal(cleanBullet("Easy To Clean With A Cloth"), "Easy to Clean with a Cloth");
  assert.equal(
    cleanBullet("5-Years Warranty on Manufacturing Defects*"),
    "5-Year Manufacturer Warranty",
  );
  assert.equal(cleanBullet("Anodized Body"), "Anodised Body");
});

test("bullets are capped at 6 and keep the warranty line", () => {
  const b = ["a1", "a2", "a3", "a4", "a5", "a6", "7-Year Warranty on Manufacturing Defects"];
  const out = cleanBullets(b);
  assert.equal(out.length, 6);
  assert.equal(out.at(-1), "7-Year Manufacturer Warranty");
});

test("overview keeps two sentences", () => {
  assert.equal(cleanOverview("One. Two! Three."), "One. Two!");
});

test("derived specs and model-row filter", () => {
  assert.deepEqual(derivedSpecs("Orb 750W 3 Jar", ["5-Year Warranty on Manufacturing Defects"]), {
    Wattage: "750 W",
    "Number of Jars": "3",
    Warranty: "5 Years",
  });
  assert.ok(isModelRow("Model Code") && isModelRow("Model / SKU") && !isModelRow("Material"));
});
