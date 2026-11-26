// Compatibility entry point: `node local-server.mjs [--no-ai]` starts the local app server.
import { main } from './server/local-server.mjs';
main().catch(() => {
  process.stderr.write('Could not start RIVER LAB. Check the configuration and whether port 8081 is free.\n');
  process.exitCode = 1;
});
