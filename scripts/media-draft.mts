/**
 * Makes compressed working copies of the owner's media in public/_draft/, which Git ignores.
 * Reads the slots in content/media.ts. Run with: npm run media:draft
 */
import { existsSync } from "node:fs";
import { copyFile, mkdir, stat } from "node:fs/promises";
import path from "node:path";
import { type Document, NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { dedup, meshopt, prune, simplify, textureCompress, weld } from "@gltf-transform/functions";
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from "meshoptimizer";
import sharp from "sharp";
import { media } from "../content/media.ts";
import type { MediaSlot } from "../lib/types.ts";

const root = path.resolve(import.meta.dirname, "..");
const publicDir = path.join(root, "public");

/** Limits from the brief: triangles and file size for each model. */
const modelLimits: Record<string, { triangles: number; kilobytes: number }> = {
  "model.poisson": { triangles: 40_000, kilobytes: 900 },
  "model.tasse": { triangles: 6_000, kilobytes: 120 },
  "model.verre-the": { triangles: 6_000, kilobytes: 120 },
};

type Row = { key: string; kilobytes: number; note: string };

function triangleCount(document: Document): number {
  let total = 0;
  for (const mesh of document.getRoot().listMeshes()) {
    for (const primitive of mesh.listPrimitives()) {
      const indices = primitive.getIndices();
      const positions = primitive.getAttribute("POSITION");
      total += Math.floor((indices ?? positions)?.getCount() ?? 0) / 3;
    }
  }
  return Math.floor(total);
}

async function draftPhoto(slot: MediaSlot, source: string, target: string): Promise<string> {
  const info = await sharp(source)
    .rotate()
    .resize({ width: 2000, withoutEnlargement: true })
    .jpeg({ quality: 78, mozjpeg: true })
    .toFile(target);
  if (slot.kind !== "model" && (info.width !== slot.width || info.height !== slot.height)) {
    process.exitCode = 1;
    return `size is ${info.width}x${info.height}, media.ts says ${slot.width}x${slot.height}`;
  }
  return `${info.width}x${info.height}`;
}

async function draftModel(slot: MediaSlot, source: string, target: string): Promise<string> {
  await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready, MeshoptSimplifier.ready]);
  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
    "meshopt.decoder": MeshoptDecoder,
    "meshopt.encoder": MeshoptEncoder,
  });
  const document = await io.read(source);
  const before = triangleCount(document);
  const limit = modelLimits[slot.key];
  const tooMany = limit !== undefined && before > limit.triangles;

  await document.transform(
    dedup(),
    prune(),
    weld(),
    ...(tooMany && limit
      ? [
          simplify({
            simplifier: MeshoptSimplifier,
            ratio: (limit.triangles / before) * 0.95,
            error: 0.02,
          }),
        ]
      : []),
    textureCompress({ encoder: sharp, targetFormat: "webp", resize: [1024, 1024] }),
    meshopt({ encoder: MeshoptEncoder, level: "medium" }),
  );
  await io.write(target, document);

  const after = triangleCount(document);
  const kilobytes = (await stat(target)).size / 1024;
  const problems = [
    limit && after > limit.triangles ? `over ${limit.triangles} triangles` : "",
    limit && kilobytes > limit.kilobytes ? `over ${limit.kilobytes} KB` : "",
  ].filter(Boolean);
  return `${before} → ${after} triangles${problems.length ? `, ${problems.join(", ")}` : ""}`;
}

async function main(): Promise<void> {
  const sourceDir = ["asset", "assets"].map((name) => path.join(root, name)).find(existsSync);
  if (!sourceDir) {
    console.log("No media folder found. The site will show placeholders.");
    return;
  }

  const rows: Row[] = [];
  const missing: string[] = [];

  for (const slot of media) {
    if (!slot.source || !slot.file) continue;
    const source = path.join(sourceDir, slot.source);
    if (!existsSync(source)) {
      missing.push(`${slot.key}: ${slot.source}`);
      continue;
    }
    const target = path.join(publicDir, slot.file);
    await mkdir(path.dirname(target), { recursive: true });

    let note: string;
    if (slot.kind === "photo") note = await draftPhoto(slot, source, target);
    else if (slot.kind === "model") note = await draftModel(slot, source, target);
    else {
      await copyFile(source, target);
      note = "copied as is";
    }
    rows.push({ key: slot.key, kilobytes: Math.round((await stat(target)).size / 1024), note });
  }

  console.table(rows);
  if (missing.length) {
    console.log(`Source files not found, placeholders will show:\n  ${missing.join("\n  ")}`);
  }
}

await main();
