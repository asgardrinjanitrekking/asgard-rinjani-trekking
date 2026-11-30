import { readFile } from "node:fs/promises";
import { resolve, sep } from "node:path";
import { imageMetadata } from "astro/assets/utils";

export async function publicImageDimensions(src: string) {
  const prefix = `${import.meta.env.BASE_URL.replace(/\/+$/, "")}/images/`;
  if (!src.startsWith(prefix)) return {};

  const root = resolve("public/images");
  const file = resolve(root, decodeURIComponent(src.slice(prefix.length)));
  if (!file.startsWith(root + sep)) return {};

  try {
    const { width, height } = await imageMetadata(await readFile(file), src);
    return { width, height };
  } catch {
    // Some uploaded images, such as SVGs without intrinsic dimensions, rely on CSS.
    return {};
  }
}
