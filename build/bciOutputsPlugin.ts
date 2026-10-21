import {
  copyFileSync,
  createReadStream,
  existsSync,
  mkdirSync,
  readFileSync,
  statSync,
} from 'node:fs';
import { dirname, extname, join, normalize, sep } from 'node:path';
import type { Plugin, ResolvedConfig } from 'vite';

const URL_PREFIX = '/outputs/outputs/';
const TYPES: Record<string, string> = {
  '.json': 'application/json; charset=utf-8',
  '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  '.png': 'image/png',
  '.html': 'text/html; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.csv': 'text/csv; charset=utf-8',
};

/**
 * Publishes selected files from outputs/outputs/ at the same nested path
 * (/outputs/outputs/<CODE>/<YEAR>/<file>), without moving or copying the
 * source folder in the repo. Only files listed in public/data/bci/files.json
 * (written by `npm run data`) are served or copied; that list leaves out raw
 * eBird data and anything with observer names or IDs.
 */
export function bciOutputs(root: string): Plugin {
  const outputsDir = join(root, 'outputs', 'outputs');
  const listFile = join(root, 'public', 'data', 'bci', 'files.json');
  let config: ResolvedConfig;

  const allowed = (): Set<string> =>
    existsSync(listFile)
      ? new Set(JSON.parse(readFileSync(listFile, 'utf8')) as string[])
      : new Set();

  /** Resolves a request path to a file inside outputs/outputs/, or null. */
  const resolve = (rel: string, list: Set<string>): string | null => {
    if (!list.has(rel)) return null;
    const file = normalize(join(outputsDir, rel));
    return file.startsWith(outputsDir + sep) && existsSync(file) ? file : null;
  };

  return {
    name: 'bci-outputs',
    configResolved(resolved) {
      config = resolved;
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!req.url?.startsWith(URL_PREFIX)) return next();
        const rel = decodeURIComponent(req.url.slice(URL_PREFIX.length).split('?')[0] ?? '');
        const file = resolve(rel, allowed());
        if (!file) {
          res.statusCode = 404;
          res.end('Not found');
          return;
        }
        res.setHeader(
          'Content-Type',
          TYPES[extname(file).toLowerCase()] ?? 'application/octet-stream',
        );
        res.setHeader('Content-Length', String(statSync(file).size));
        createReadStream(file).pipe(res);
      });
    },
    writeBundle() {
      const list = allowed();
      let copied = 0;
      for (const rel of list) {
        const file = resolve(rel, list);
        if (!file) {
          config.logger.warn(`bci-outputs: ${rel} is listed but missing from outputs/outputs`);
          continue;
        }
        const target = join(config.build.outDir, 'outputs', 'outputs', rel);
        mkdirSync(dirname(target), { recursive: true });
        copyFileSync(file, target);
        copied += 1;
      }
      config.logger.info(`bci-outputs: published ${copied} output files`);
    },
  };
}
