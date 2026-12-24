import path from 'path'; import { pathToFileURL } from 'url';
const SITE = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..', '..', 'praisekoobee-github-pages');
const THREE = path.join(SITE, 'lean-games', 'vendor', 'three');
export async function resolve(spec, ctx, next) {
  if (spec.startsWith('/lean-sensei/') || spec.startsWith('/lean-games/')) return { url: pathToFileURL(path.join(SITE, spec)).href, shortCircuit: true };
  if (spec === 'three') return { url: pathToFileURL(path.join(THREE, 'three.module.min.js')).href, shortCircuit: true };
  if (spec.startsWith('three/addons/')) return { url: pathToFileURL(path.join(THREE, 'addons', spec.slice(13))).href, shortCircuit: true };
  return next(spec, ctx);
}
