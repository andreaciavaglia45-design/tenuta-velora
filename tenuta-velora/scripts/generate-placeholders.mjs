import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { deflateSync } from "node:zlib";

const root = new URL("..", import.meta.url).pathname;

const colors = {
  ivory: "#F4EFE6",
  ivoryLight: "#FBF8F1",
  charcoal: "#191716",
  burgundy: "#5A1F2E",
  olive: "#6F7351",
  gold: "#B89B5E",
  dark: "#0E0D0C",
  clay: "#9A7560",
  dusk: "#3A2E2B"
};

const crcTable = new Uint32Array(256).map((_, index) => {
  let c = index;
  for (let k = 0; k < 8; k += 1) {
    c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  return c >>> 0;
});

function crc32(buffer) {
  let c = 0xffffffff;
  for (let i = 0; i < buffer.length; i += 1) {
    c = crcTable[(c ^ buffer[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data = Buffer.alloc(0)) {
  const typeBuffer = Buffer.from(type);
  const length = Buffer.alloc(4);
  const crc = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuffer, data])));
  return Buffer.concat([length, typeBuffer, data, crc]);
}

function hexToRgb(hex) {
  const clean = hex.replace("#", "");
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16)
  ];
}

function mix(a, b, t) {
  return a.map((value, index) => Math.round(value + (b[index] - value) * t));
}

function clamp(value, min = 0, max = 255) {
  return Math.max(min, Math.min(max, value));
}

function noise(x, y, seed = 1) {
  const value = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453;
  return value - Math.floor(value);
}

function softstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function applyGrain(rgb, amount, x, y, seed) {
  const n = (noise(x, y, seed) - 0.5) * amount;
  return rgb.map((value) => clamp(Math.round(value + n)));
}

function isEllipse(x, y, cx, cy, rx, ry) {
  return ((x - cx) ** 2) / (rx ** 2) + ((y - cy) ** 2) / (ry ** 2) <= 1;
}

function drawPng(width, height, paint) {
  const stride = width * 4 + 1;
  const raw = Buffer.alloc(stride * height);

  for (let y = 0; y < height; y += 1) {
    const row = y * stride;
    raw[row] = 0;
    for (let x = 0; x < width; x += 1) {
      const offset = row + 1 + x * 4;
      const [r, g, b, a = 255] = paint(x / (width - 1), y / (height - 1), x, y);
      raw[offset] = r;
      raw[offset + 1] = g;
      raw[offset + 2] = b;
      raw[offset + 3] = a;
    }
  }

  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header[8] = 8;
  header[9] = 6;
  header[10] = 0;
  header[11] = 0;
  header[12] = 0;

  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", header),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND")
  ]);
}

function landscapePalette(kind) {
  const map = {
    estate: [colors.dark, colors.olive, colors.gold, colors.ivory],
    cellar: [colors.dark, colors.dusk, colors.burgundy, colors.gold],
    vineyard: [colors.ivory, colors.olive, colors.gold, colors.dark],
    hospitality: [colors.ivoryLight, colors.clay, colors.burgundy, colors.gold],
    journal: [colors.ivory, colors.gold, colors.olive, colors.charcoal],
    case: [colors.dark, colors.burgundy, colors.olive, colors.ivory],
    contact: [colors.ivory, colors.olive, colors.burgundy, colors.dark]
  };
  return map[kind] || map.estate;
}

function landscape(kind, seed = 1) {
  const [top, middle, accent, bottom] = landscapePalette(kind).map(hexToRgb);
  return (nx, ny, x, y) => {
    let rgb = mix(top, bottom, ny);

    const hillOne = 0.42 + Math.sin(nx * 5.6 + seed) * 0.035;
    const hillTwo = 0.58 + Math.cos(nx * 4.1 + seed * 0.4) * 0.045;
    if (ny > hillOne) rgb = mix(rgb, middle, softstep(hillOne, 1, ny) * 0.82);
    if (ny > hillTwo) rgb = mix(rgb, hexToRgb(colors.dark), softstep(hillTwo, 1, ny) * 0.42);

    if (ny > 0.48) {
      const row = Math.abs(((nx + ny * 1.45 + seed * 0.03) % 0.105) - 0.0525);
      const depth = softstep(0.48, 1, ny);
      if (row < 0.004 + depth * 0.005) rgb = mix(rgb, accent, 0.46);
      if (row > 0.045 && row < 0.049) rgb = mix(rgb, hexToRgb(colors.dark), 0.18);
    }

    if (kind === "cellar") {
      const arch = Math.abs(nx - 0.5);
      if (ny > 0.18 && arch < 0.34 && isEllipse(nx, ny, 0.5, 0.52, 0.36, 0.46)) {
        rgb = mix(rgb, hexToRgb(colors.burgundy), 0.18);
      }
      for (let i = 0; i < 6; i += 1) {
        const cx = 0.16 + i * 0.135;
        if (isEllipse(nx, ny, cx, 0.7, 0.075, 0.13)) rgb = mix(rgb, hexToRgb(colors.clay), 0.55);
        if (isEllipse(nx, ny, cx, 0.7, 0.05, 0.09)) rgb = mix(rgb, hexToRgb(colors.dark), 0.18);
      }
    }

    if (kind === "hospitality" || kind === "contact") {
      if (ny > 0.62 && ny < 0.68) rgb = mix(rgb, hexToRgb(colors.ivoryLight), 0.48);
      if (ny > 0.68) rgb = mix(rgb, hexToRgb(colors.dark), 0.24);
      for (let i = 0; i < 5; i += 1) {
        const cx = 0.18 + i * 0.16;
        if (isEllipse(nx, ny, cx, 0.58, 0.025, 0.08)) rgb = mix(rgb, hexToRgb(colors.gold), 0.5);
      }
    }

    return [...applyGrain(rgb, 16, x, y, seed), 255];
  };
}

function bottle(accentHex, seed = 1) {
  const accent = hexToRgb(accentHex);
  const bgA = hexToRgb(colors.ivoryLight);
  const bgB = hexToRgb(colors.dark);
  const glass = hexToRgb(colors.charcoal);
  const paper = hexToRgb(colors.ivory);

  return (nx, ny, x, y) => {
    let rgb = mix(bgA, bgB, ny * 0.78);
    const halo = isEllipse(nx, ny, 0.5, 0.48, 0.38, 0.42);
    if (halo) rgb = mix(rgb, accent, 0.25);

    const body = ny > 0.28 && ny < 0.86 && Math.abs(nx - 0.5) < 0.15;
    const shoulder = isEllipse(nx, ny, 0.5, 0.32, 0.17, 0.12) && ny > 0.24;
    const neck = ny > 0.12 && ny < 0.38 && Math.abs(nx - 0.5) < 0.055;
    const punt = isEllipse(nx, ny, 0.5, 0.86, 0.15, 0.05);
    if (body || shoulder || neck || punt) rgb = mix(glass, accent, 0.18 + noise(x, y, seed) * 0.08);

    if (ny > 0.13 && ny < 0.2 && Math.abs(nx - 0.5) < 0.06) rgb = mix(accent, hexToRgb(colors.gold), 0.28);
    if (ny > 0.54 && ny < 0.68 && Math.abs(nx - 0.5) < 0.13) rgb = mix(paper, accent, 0.08);
    if (ny > 0.57 && ny < 0.585 && Math.abs(nx - 0.5) < 0.08) rgb = mix(accent, glass, 0.2);
    if (ny > 0.705 && ny < 0.735 && Math.abs(nx - 0.5) < 0.095) rgb = mix(hexToRgb(colors.gold), paper, 0.26);

    const highlight = Math.abs(nx - 0.43) < 0.012 && ny > 0.28 && ny < 0.78;
    if (highlight) rgb = mix(rgb, hexToRgb(colors.ivory), 0.28);

    return [...applyGrain(rgb, 10, x, y, seed), 255];
  };
}

function writeImage(path, width, height, painter) {
  const absolute = join(root, path);
  mkdirSync(dirname(absolute), { recursive: true });
  writeFileSync(absolute, drawPng(width, height, painter));
  console.log(`created ${path}`);
}

const landscapeImages = [
  ["public/images/hero-estate.png", "estate", 1],
  ["public/images/tenuta-courtyard.png", "hospitality", 2],
  ["public/images/cellar-barrels.png", "cellar", 3],
  ["public/images/territory-hills.png", "vineyard", 4],
  ["public/images/vineyard-rows.png", "vineyard", 5],
  ["public/images/olive-grove.png", "estate", 6],
  ["public/images/wines-hero.png", "cellar", 7],
  ["public/images/wines-table.png", "hospitality", 8],
  ["public/images/experiences-hero.png", "hospitality", 9],
  ["public/images/experiences/private-tasting.png", "cellar", 10],
  ["public/images/journal-hero.png", "journal", 11],
  ["public/images/contact-hero.png", "contact", 12],
  ["public/images/case-study-hero.png", "case", 13],
  ["public/images/case-study-system.png", "case", 14],
  ["public/images/og-tenuta-velora.png", "estate", 15],
  ["public/images/experiences/degustazione-velora.png", "cellar", 16],
  ["public/images/experiences/pranzo-tra-le-vigne.png", "hospitality", 17],
  ["public/images/experiences/verticale-in-barricaia.png", "cellar", 18],
  ["public/images/journal/vendemmia-lenta.png", "vineyard", 19],
  ["public/images/journal/silenzio-barricaia.png", "cellar", 20],
  ["public/images/journal/olio-nuovo.png", "hospitality", 21],
  ["public/images/journal/erba-filari.png", "vineyard", 22],
  ["public/images/journal/tre-calici.png", "journal", 23]
];

for (const [path, kind, seed] of landscapeImages) {
  writeImage(path, 1500, 1000, landscape(kind, seed));
}

const bottleImages = [
  ["public/images/wines/velora-rosso-riserva.png", colors.burgundy, 31],
  ["public/images/wines/aurora-del-bosco.png", colors.gold, 32],
  ["public/images/wines/pietra-serena-rosato.png", "#C78A82", 33],
  ["public/images/wines/ombra-lunga.png", colors.dark, 34],
  ["public/images/wines/le-lune-brut-nature.png", colors.olive, 35]
];

for (const [path, accent, seed] of bottleImages) {
  writeImage(path, 1000, 1300, bottle(accent, seed));
}
