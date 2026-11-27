// Compatibility entry point: `node lan-server.mjs` opens a standalone LAN room on port 8082.
import { createLanRoom } from './server/lan.mjs';
createLanRoom({ announce: {}, settings: { lanJoin: true } })
  .then(room => process.stdout.write(JSON.stringify({ hostURL: room.hostURL, urls: room.urls, code: room.code }) + '\n'))
  .catch(() => { process.stderr.write('联机端口 8082 已占用，或无法启动房间。\n'); process.exitCode = 1; });
