import { readFileSync } from 'node:fs';

export const FAVICON_SVG = readFileSync(new URL('../../favicon.svg', import.meta.url), 'utf8');
