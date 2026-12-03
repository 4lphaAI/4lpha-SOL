import { spawn } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const directory = fileURLToPath(new URL(".", import.meta.url));
const require = createRequire(import.meta.url);
const windows = process.platform === "win32";
const host = "127.0.0.1";
const port = Number(process.env.PORT || 3017);
const url = `http://${host}:${port}/`;
const title = "<title>4lpha SOL: Marketplace</title>";

function run(command, args, stdio) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { cwd: directory, stdio });
    child.once("error", reject);
    child.once("exit", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`${command} exited with code ${code}.`));
    });
  });
}

function openBrowser() {
  console.log(`Open 4lpha SOL at ${url}`);
  const opening = windows
    ? run("cmd.exe", ["/d", "/c", "start", '""', url], "ignore")
    : run("/usr/bin/open", [url], "ignore");
  return opening.catch(() => console.log("Open the link above in your browser."));
}

async function installIfNeeded() {
  const manifest = require("./package.json");
  const packages = { ...manifest.dependencies, ...manifest.devDependencies };
  const installed = Object.entries(packages).every(([name, version]) => {
    const file = new URL(`./node_modules/${name}/package.json`, import.meta.url);
    return existsSync(file) && JSON.parse(readFileSync(file, "utf8")).version === version;
  });
  if (installed) return;
  console.log("Installing the app dependencies. The first launch needs internet access.");
  const args = ["ci", "--include=dev", "--ignore-scripts", "--no-audit", "--no-fund"];
  if (windows) await run("cmd.exe", ["/d", "/c", "npm.cmd", ...args], "inherit");
  else await run("npm", args, "inherit");
}

async function launch() {
  const [major, minor] = process.versions.node.split(".").map(Number);
  if (major < 22 || (major === 22 && minor < 12)) {
    throw new Error("Install Node.js 22.12 or newer from https://nodejs.org/ and try again.");
  }
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("Invalid PORT.");
  // Claim the port before installing so two clicks cannot start concurrent installs.
  let handle;
  const server = createServer((req, res) => {
    if (handle) return handle(req, res);
    res.writeHead(503, { "X-4lpha-Preview": "starting" });
    res.end("4lpha SOL is starting.");
  });
  try {
    await new Promise((resolve, reject) => server.once("error", reject).listen(port, host, resolve));
  } catch (error) {
    if (error.code !== "EADDRINUSE") throw error;
    const response = await fetch(url, { redirect: "manual", signal: AbortSignal.timeout(15000) });
    if (response.headers.get("X-4lpha-Preview") === "starting") {
      console.log("4lpha SOL is already starting. Its window will open the browser.");
      return;
    }
    if (response.ok && (await response.text()).includes(title)) return openBrowser();
    throw new Error(`Another app is using port ${port}. Close it or choose another PORT.`);
  }

  try {
    process.chdir(directory);
    await installIfNeeded();
    const next = require("next");
    const app = next({ dev: true, dir: directory, hostname: host, port, httpServer: server });
    console.log("Starting 4lpha SOL. Keep this window open. Press Ctrl+C to stop.");
    await app.prepare();
    handle = app.getRequestHandler();
    const home = await fetch(url);
    if (!home.ok || !(await home.text()).includes(title)) throw new Error("Marketplace failed to load.");
    await openBrowser();
  } catch (error) {
    server.close();
    throw error;
  }
}

launch().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
