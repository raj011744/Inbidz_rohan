import { existsSync } from "node:fs";
import { artworks, galleryCategories, sizeText } from "../data/artworks.ts";
import { blend, showing, stopFor } from "../components/gallery/stops.ts";
import assert from "node:assert/strict";
import { test } from "node:test";
import { coverCrop } from "./crop.ts";
import { parseEnquiry, validateEnquiry, artworkUrl, whatsappUrl, type Enquiry } from "./enquiry.ts";
import { fromUnit, toUnit } from "./units.ts";

const valid: Enquiry = {
  name: "Test", phone: "+91 98765 43210", email: "t@example.com", city: "Delhi", category: "Wall murals",
  dimensions: "4 × 3 m", medium: "Acrylic", description: "A mural for a lobby wall.", references: "", design: "",
};

test("valid enquiry passes, and missing or junk input is rejected", () => {
  assert.deepEqual(validateEnquiry(valid), {});
  const e = validateEnquiry(parseEnquiry({ name: 5, email: "nope", category: "Tattoos" }));
  assert.deepEqual(Object.keys(e).sort(), ["category", "city", "description", "email", "name", "phone"]);
  assert.ok(validateEnquiry(parseEnquiry(null)).name);
});

test("the WhatsApp link carries every answer to the Inbidz number", () => {
  const url = new URL(whatsappUrl({ ...valid, description: "Lobby & café, 50% teal\nसाथ में" , design: "Wall: 5 × 3 m" }));
  assert.equal(url.origin + url.pathname, "https://wa.me/918376060537");
  const text = url.searchParams.get("text")!;
  for (const part of ["Name: Test", "+91 98765 43210", "t@example.com", "Delhi", "Wall murals", "4 × 3 m", "Acrylic", "Lobby & café, 50% teal\nसाथ में", "Wall: 5 × 3 m"])
    assert.ok(text.includes(part), part);
  assert.ok(!text.includes("Reference links"));
});

test("crop never stretches the image", () => {
  for (const [aspect, w, h, zoom] of [[2, 1, 1, 1], [0.5, 4, 1, 1], [1.5, 3, 2, 2.5]]) {
    const { repeat, offset } = coverCrop(aspect, w, h, { zoom, x: 1, y: 0 });
    assert.ok(Math.abs((repeat[0] * aspect) / repeat[1] - w / h) < 1e-9);
    assert.ok(offset[0] + repeat[0] <= 1 + 1e-9 && offset[1] >= 0);
  }
});

test("units round-trip", () => {
  assert.equal(toUnit(3.048, "ft"), 10);
  assert.equal(toUnit(fromUnit(250, "cm"), "m"), 2.5);
});

test("the gallery wall is exactly each work's size at its stop, and nothing is left showing twice", () => {
  const stops = artworks.map(stopFor);
  artworks.forEach((a, i) => {
    const at = blend(stops, i);
    assert.equal(at.from, i);
    if (!a.cutout && !a.photo) assert.deepEqual([at.wall[0], at.wall[1]], [a.widthM, a.heightM]);
    assert.deepEqual(artworks.map((_, j) => showing(artworks, j, at.from, at.t)).filter(Boolean), [1]);
  });
});

test("each artwork's Enquire link opens the Inbidz chat with its name and size", () => {
  const url = new URL(artworkUrl("Lion", `Mural, ${sizeText({ widthM: 1.8, heightM: 2.4 })}`));
  assert.equal(url.pathname, "/918376060537");
  assert.match(url.searchParams.get("text")!, /"Lion" by Rohan Sharma\.\nMural, Approx\. 1\.8 × 2\.4 m/);
  assert.equal(sizeText({ widthM: 0.4, heightM: 0.46, measured: true }), "40 × 46 cm");
});

test("every picture listed is in public, and each collection's works sit together", () => {
  const files = [...artworks.flatMap((a) => [a.src, a.cutout?.src, a.cutout?.depthSrc])];
  assert.deepEqual(files.filter((f) => f && !existsSync(`public${f}`)), []);
  assert.deepEqual(artworks.map((a) => a.category).filter((c, i, all) => c !== all[i - 1]), [...galleryCategories]);
});
