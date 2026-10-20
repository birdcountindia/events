import { existsSync, readdirSync } from 'node:fs';
import { readSheet } from 'read-excel-file/node';
import type { Plugin } from 'vite';
import { parseContributorSheet, type ContributorRecord } from '../src/content/contributorSheet';

/** Folders (under public/) holding the species photos; same filenames in both. */
const THUMB_DIR = 'images/cropped_480x320/cropped_480x320';
const FULL_DIR = 'images/cropped_960x640/cropped_960x640';
/** Spreadsheet (under public/) with COMMON.NAME, SCIENTIFIC.NAME and contributor. */
const CONTRIBUTORS_FILE = 'data/image-contributors.xlsx';
const MODULE_ID = 'virtual:species-photos';

const IMAGE_FILE = /\.(jpe?g|png|webp)$/i;

/**
 * Exposes `virtual:species-photos`: the photo filenames found in both species
 * folders, plus the contributor records from the spreadsheet. Everything is
 * read at dev/build time, so no image or credit is listed by hand and the
 * browser never downloads the .xlsx. Adding or removing a photo, or saving
 * the spreadsheet, refreshes the list (full reload in dev).
 */
export function speciesPhotos(publicDir: string): Plugin {
  const resolvedId = `\0${MODULE_ID}`;
  const list = (dir: string) =>
    existsSync(publicDir + dir)
      ? readdirSync(publicDir + dir).filter((f) => IMAGE_FILE.test(f))
      : [];

  async function contributors(warn: (message: string) => void): Promise<ContributorRecord[]> {
    const file = publicDir + CONTRIBUTORS_FILE;
    if (!existsSync(file)) return [];
    try {
      return parseContributorSheet(await readSheet(file));
    } catch (error) {
      // Photos still work without credits; say why the credits are missing.
      warn(`Could not read ${CONTRIBUTORS_FILE}: ${(error as Error).message}`);
      return [];
    }
  }

  return {
    name: 'species-photos',
    resolveId: (id) => (id === MODULE_ID ? resolvedId : undefined),
    async load(id) {
      if (id !== resolvedId) return;
      const full = new Set(list(FULL_DIR));
      const files = list(THUMB_DIR)
        .filter((f) => full.has(f))
        .sort((a, b) => a.localeCompare(b));
      const records = await contributors((m) => this.warn(m));
      return [
        `export const THUMB_DIR = ${JSON.stringify(`/${THUMB_DIR}`)};`,
        `export const FULL_DIR = ${JSON.stringify(`/${FULL_DIR}`)};`,
        `export const FILES = ${JSON.stringify(files)};`,
        `export const CONTRIBUTORS = ${JSON.stringify(records)};`,
      ].join('\n');
    },
    configureServer(server) {
      const refresh = (file: string) => {
        const path = file.replace(/\\/g, '/');
        if (!path.includes('/images/cropped_') && !path.endsWith(CONTRIBUTORS_FILE)) return;
        const mod = server.moduleGraph.getModuleById(resolvedId);
        if (mod) server.moduleGraph.invalidateModule(mod);
        server.ws.send({ type: 'full-reload' });
      };
      server.watcher.on('add', refresh);
      server.watcher.on('change', refresh);
      server.watcher.on('unlink', refresh);
    },
  };
}
