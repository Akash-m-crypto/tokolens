import { randomUUID } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import postgres from 'postgres';
import type { Baseline } from './engine';
import type { Optimisation } from './optimise';
export type SavedReport = Baseline & { id: string; createdAt: string; optimisation?: Optimisation };
const sql = process.env.DATABASE_URL ? postgres(process.env.DATABASE_URL, { max: 3, prepare: false }) : null;
const directory = path.join(process.cwd(), '.data', 'reports');
export function storageMode() { return sql ? 'database' : 'local'; }
export async function saveReport(baseline: Baseline & { optimisation?: Optimisation }): Promise<SavedReport> {
  const report = { ...baseline, id: randomUUID(), createdAt: new Date().toISOString() };
  if (sql) {
    await sql`insert into reports (id, snapshot) values (${report.id}, ${sql.json(report)})`;
  } else {
    if (process.env.VERCEL) throw new Error('Configure DATABASE_URL before saving reports on Vercel.');
    await mkdir(directory, { recursive: true });
    await writeFile(path.join(directory, `${report.id}.json`), JSON.stringify(report), { flag: 'wx' });
  }
  return report;
}
export async function loadReport(id: string): Promise<SavedReport | null> {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) return null;
  if (sql) {
    const rows = await sql`select snapshot from reports where id = ${id}::uuid`;
    return rows[0]?.snapshot as SavedReport ?? null;
  }
  if (process.env.VERCEL) return null;
  try { return JSON.parse(await readFile(path.join(directory, `${id}.json`), 'utf8')) as SavedReport; }
  catch (error) { if ((error as NodeJS.ErrnoException).code === 'ENOENT') return null; throw error; }
}
