// Command-line entry of `hexadata-brand-check-css` (see check-css.ts).
import process from 'node:process';
import { run } from './check-css.js';

process.exitCode = run(process.argv.slice(2));
