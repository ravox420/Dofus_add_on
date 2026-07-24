import { readdir } from "node:fs/promises";
import { resolve } from "node:path";
import { readSnapshot } from "../lib/snapshot.mjs";

const snapshotsDirectory = resolve("data/snapshots");

try {
  const entries = await readdir(snapshotsDirectory, { withFileTypes: true });
  const snapshotFiles = entries
    .filter((entry) => entry.isFile() && entry.name.endsWith(".json"))
    .map((entry) => resolve(snapshotsDirectory, entry.name))
    .sort();

  for (const snapshotFile of snapshotFiles) {
    await readSnapshot(snapshotFile);
  }

  console.log(`${snapshotFiles.length} snapshot(s) validado(s).`);
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
