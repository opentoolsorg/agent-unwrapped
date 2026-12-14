#!/usr/bin/env node
import { main } from '../lib/cli.mjs';

main().then((result) => {
  if (result.stdout) process.stdout.write(result.stdout);
  process.exitCode = result.exitCode || 0;
}).catch((error) => {
  console.error(`agent-unwrapped: ${error.message}`);
  process.exitCode = 1;
});
