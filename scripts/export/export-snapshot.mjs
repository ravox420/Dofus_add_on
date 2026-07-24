import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { readSnapshot } from "../lib/snapshot.mjs";

const [, , snapshotArgument, outputArgument] = process.argv;

if (!snapshotArgument || !outputArgument) {
  console.error(
    "Uso: npm run export:snapshot -- <snapshot.json> <arquivo-de-saída.json>",
  );
  process.exitCode = 1;
} else {
  const inputPath = resolve(snapshotArgument);
  const outputPath = resolve(outputArgument);

  try {
    const snapshot = await readSnapshot(inputPath);

    await mkdir(dirname(outputPath), { recursive: true });
    await writeFile(
      outputPath,
      `${JSON.stringify(snapshot, null, 2)}\n`,
      "utf8",
    );

    console.log(`Snapshot ${snapshot.id} exportado para ${outputPath}.`);
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  }
}
