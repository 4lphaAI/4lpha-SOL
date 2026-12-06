import { spawn } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { findPowerShell } from "./lib/windows-powershell.mjs";
import { join } from "node:path";
import { followLocalLogs, localLogCursors } from "./lib/local-console.mjs";

const directory = fileURLToPath(new URL(".", import.meta.url));
const require = createRequire(import.meta.url);
const windows = process.platform === "win32";
const host = "127.0.0.1";
const port = Number(process.env.PORT || 3017);
const url = `http://${host}:${port}/`;
const title = "<title>4lpha SOL: Marketplace</title>";

function run(command, args, stdio) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { cwd: directory, stdio, windowsHide: windows });
    child.once("error", reject);
    child.once("exit", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`${command} exited with code ${code}.`));
    });
  });
}

// When the app is already running, this window has nothing left to do: say so and stay
// open for a few seconds so a double-click does not just flash a window and vanish.
async function explainReuse(message) {
  console.log("");
  console.log(message);
  console.log("The server runs in the window that started it. Close that window or press Ctrl+C there to stop it.");
  console.log("This window closes in 8 seconds.");
  await new Promise((resolve) => setTimeout(resolve, 8000));
}

function openBrowser(destination = url) {
  console.log(`Open 4lpha SOL at ${destination}`);
  const opening = windows
    ? run("cmd.exe", ["/d", "/c", "start", '""', destination], "ignore")
    : run("/usr/bin/open", [destination], "ignore");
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
  if (windows && existsSync(new URL("../dist/manual-live/active-release", import.meta.url))) {
    const resume = fileURLToPath(new URL("../scripts/resume-manual-local.ps1", import.meta.url));
    const logs = join(process.env.LOCALAPPDATA, "4lpha", "SOL", "Manual");
    try {
      await run(await findPowerShell(), ["-NoProfile", "-NonInteractive", "-File", resume], "inherit");
    } catch (e) {
      await localLogCursors(logs);
      throw e;
    }
    await openBrowser("https://localhost:3443/");
    const consoleSession = new AbortController();
    const stop = () => consoleSession.abort();
    process.once("SIGINT", stop);
    try {
      await followLocalLogs(logs, consoleSession.signal);
    } finally {
      process.removeListener("SIGINT", stop);
    }
    return;
  }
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
      return explainReuse("4lpha SOL is already starting in another window. That window will open the browser.");
    }
    if (response.ok && (await response.text()).includes(title)) {
      await openBrowser();
      return explainReuse(`4lpha SOL is already running at ${url}`);
    }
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
