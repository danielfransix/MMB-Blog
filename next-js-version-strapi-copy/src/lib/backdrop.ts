import sharp from "sharp";

/**
 * Transparent thumbnails must never show what is behind them. For an image that has
 * transparent pixels this returns an opaque, lightened version of its dominant colour
 * to use as the frame background; for fully opaque images it returns null.
 * Results are cached for the life of the server process.
 */
const cache = new Map<string, Promise<string | null>>();

export function backdropFor(url: string | null | undefined): Promise<string | null> {
  if (!url || !/^https?:\/\//.test(url)) return Promise.resolve(null);
  let hit = cache.get(url);
  if (!hit) {
    hit = compute(url).catch(() => null);
    cache.set(url, hit);
  }
  return hit;
}

async function compute(url: string): Promise<string | null> {
  const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
  if (!res.ok) return null;
  const input = Buffer.from(await res.arrayBuffer());

  const { data, info } = await sharp(input)
    .resize(64, 64, { fit: "inside" })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  let transparent = 0;
  const buckets = new Map<number, { n: number; r: number; g: number; b: number }>();
  for (let i = 0; i < data.length; i += info.channels) {
    const a = data[i + 3];
    if (a < 250) transparent++;
    if (a < 128) continue; // only visible pixels decide the colour
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const key = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
    const bucket = buckets.get(key) ?? { n: 0, r: 0, g: 0, b: 0 };
    bucket.n++; bucket.r += r; bucket.g += g; bucket.b += b;
    buckets.set(key, bucket);
  }
  const pixels = data.length / info.channels;
  if (transparent / pixels < 0.002 || buckets.size === 0) return null; // effectively opaque

  const top = [...buckets.values()].sort((x, y) => y.n - x.n)[0];
  const mix = (c: number) => Math.round((c / top.n) * 0.2 + 255 * 0.8); // 80% towards white
  return `rgb(${mix(top.r)} ${mix(top.g)} ${mix(top.b)})`;
}
