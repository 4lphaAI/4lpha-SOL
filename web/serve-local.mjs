import { readFileSync } from "node:fs";
import { createServer } from "node:http";
import { createServer as createHttpsServer } from "node:https";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import next from "next";
import { localOrigin, manualPagePath, previewResponse } from "./lib/local-navigation.mjs";

const directory = fileURLToPath(new URL(".", import.meta.url));
const bind = "127.0.0.1";
const authority = new URL(localOrigin).host;
const tls = join(process.env.LOCALAPPDATA, "4lpha", "SOL", "Manual", "tls");
const https = createHttpsServer({
  cert: readFileSync(join(tls, "server.pem")),
  key: readFileSync(join(tls, "server-key.pem")),
  minVersion: "TLSv1.2",
});
const app = next({ dev: true, dir: directory, hostname: "localhost", port: 3443, httpServer: https });
const legacy = createServer((req, res) => {
  const { status, headers } = previewResponse(req.method, req.headers.host, req.url);
  res.writeHead(status, headers).end();
});
function listen(server, port) {
  return new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(port, bind, resolve);
  });
}
async function start() {
  await app.prepare();
  const handle = app.getRequestHandler();
  https.on("request", (req, res) => {
    const host = req.headers.host;
    if (!req.url?.startsWith("/") || req.url.startsWith("//") || req.url.includes("\\"))
      return res.writeHead(400).end();
    const navigation = req.method === "GET" || req.method === "HEAD";
    if (navigation && host === "127.0.0.1:3443")
      return res.writeHead(307, { location: localOrigin + req.url, "cache-control": "no-store" }).end();
    if (host !== authority) return res.writeHead(400).end();
    const manual = navigation && manualPagePath(new URL(req.url, localOrigin).pathname);
    if (manual) return res.writeHead(307, { location: localOrigin + manual, "cache-control": "no-store" }).end();
    req.headers["x-forwarded-proto"] = "https";
    req.headers["x-forwarded-host"] = authority;
    req.headers["x-forwarded-port"] = "3443";
    return handle(req, res);
  });
  await listen(https, 3443);
  await listen(legacy, 3017);
  console.log("4lpha is ready at " + localOrigin);
}
start().catch((error) => {
  console.error("Local web startup failed", error.code ?? error.name);
  process.exit(1);
});
