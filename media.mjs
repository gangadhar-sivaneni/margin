// Lists the files in public/ into media.json so the site can pick random cats and sounds.
// Runs automatically before `npm run dev` and `npm run build`, so new files are picked up.
import { readdirSync, writeFileSync } from "node:fs";

const IMAGE = /\.(jpe?g|png|gif|webp|avif)$/i;
const SOUND = /\.(mp3|wav|ogg|m4a)$/i;

function list(dir, type) {
  try {
    return readdirSync(`public/${dir}`)
      .filter((f) => type.test(f))
      .sort()
      .map((f) => `/${encodeURIComponent(dir)}/${encodeURIComponent(f)}`);
  } catch {
    console.warn(`media: public/${dir} not found, skipping`);
    return [];
  }
}

const media = {
  cats: list("cat photos", IMAGE),
  successImages: list("success images", IMAGE),
  successSounds: list("success sounds", SOUND),
  sadSounds: list("sad sounds", SOUND),
};
writeFileSync("media.json", JSON.stringify(media, null, 2) + "\n");
console.log(`media: ${Object.entries(media).map(([k, v]) => `${v.length} ${k}`).join(", ")}`);
