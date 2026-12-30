import { bundle } from '@remotion/bundler'; import path from 'node:path'; await bundle({ entryPoint: path.resolve('src/index.ts'), outDir: path.resolve('.cache/bundle') });
