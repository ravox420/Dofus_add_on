import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { readSnapshot, normalizeSnapshot } from "../lib/snapshot.mjs";

const [, , snapshotArgument, outputArgument] = process.argv;

if (!snapshotArgument) {
  console.error(
    "Uso: npm run import:snapshot -- <snapshot.json> [arquivo-de-saída.json]",
  );
  process.exitCode = 1;
} else {
  const inputPath = resolve(snapshotArgument);
  const outputPath = resolve(
    outputArgument ?? "src/data/generated/catalog.json",
  );

  try {
    const snapshot = await readSnapshot(inputPath);
    const normalized = normalizeSnapshot(snapshot);

    await mkdir(dirname(outputPath), { recursive: true });
    await writeFile(
      outputPath,
      `${JSON.stringify(normalized, null, 2)}\n`,
      "utf8",
    );

    console.log(`Snapshot ${snapshot.id} normalizado em ${outputPath}.`);
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  }
}
