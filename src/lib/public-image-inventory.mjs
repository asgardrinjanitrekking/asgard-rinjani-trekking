import { readdirSync } from "node:fs";
import { extname, join, relative, sep } from "node:path";

const supportedExtensions = new Set([".avif", ".gif", ".jpeg", ".jpg", ".png", ".svg", ".webp"]);

/** @param {string} projectRoot */
export function getPublicImagePaths(projectRoot) {
  const imagesDirectory = join(projectRoot, "public", "images");
  return readdirSync(imagesDirectory, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && supportedExtensions.has(extname(entry.name).toLowerCase()))
    .map((entry) => relative(imagesDirectory, join(entry.parentPath, entry.name)).split(sep).join("/"))
    .sort((a, b) => a.localeCompare(b));
}
