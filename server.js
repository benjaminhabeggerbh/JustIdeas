// Idea Bubbles: a tiny zero-dependency server.
// Serves the web app and reads/writes ideas.json. Every save is committed to git
// (when the folder is a git repo), so your ideas history lives in the repo.
//
//   node server.js            -> http://localhost:4321
//   PORT=8080 node server.js
//   AUTO_COMMIT=0 node server.js   (save without committing)
//   AUTO_PUSH=1 node server.js     (also git push after each commit)

const http = require("http");
const fs = require("fs");
const path = require("path");
const { execFile } = require("child_process");

const PORT = Number(process.env.PORT) || 4321;
const ROOT = __dirname;
const DATA = path.join(ROOT, "ideas.json");
const PUBLIC = path.join(ROOT, "public");
const AUTO_COMMIT = process.env.AUTO_COMMIT !== "0";
const AUTO_PUSH = process.env.AUTO_PUSH === "1";

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml" };

function git(args) {
  return new Promise((resolve) => execFile("git", args, { cwd: ROOT }, (err, out) => resolve({ ok: !err, out })));
}

let commitQueue = Promise.resolve();
function commit(message) {
  if (!AUTO_COMMIT) return;
  commitQueue = commitQueue.then(async () => {
    if (!(await git(["rev-parse", "--is-inside-work-tree"])).ok) return;
    await git(["add", "ideas.json"]);
    const res = await git(["commit", "-m", message, "--", "ideas.json"]);
    if (res.ok && AUTO_PUSH) await git(["push"]);
  });
}

function validate(data) {
  if (!data || !Array.isArray(data.groups)) return false;
  return data.groups.every((g) => g && typeof g.name === "string" && Array.isArray(g.ideas) &&
    g.ideas.every((i) => i && typeof i.title === "string"));
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, "http://x");

  if (url.pathname === "/api/ideas") {
    if (req.method === "GET") {
      res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" });
      return fs.createReadStream(DATA).pipe(res);
    }
    if (req.method === "PUT") {
      let body = "";
      req.on("data", (c) => { body += c; if (body.length > 5e6) req.destroy(); });
      req.on("end", () => {
        let data;
        try { data = JSON.parse(body); } catch { data = null; }
        if (!validate(data)) { res.writeHead(400); return res.end("Invalid ideas data"); }
        const message = (req.headers["x-change"] || "Update ideas").toString().slice(0, 200);
        fs.writeFileSync(DATA + ".tmp", JSON.stringify(data, null, 2) + "\n");
        fs.renameSync(DATA + ".tmp", DATA);
        commit(message);
        res.writeHead(204); res.end();
      });
      return;
    }
    res.writeHead(405); return res.end();
  }

  const file = path.join(PUBLIC, url.pathname === "/" ? "index.html" : path.normalize(url.pathname));
  if (!file.startsWith(PUBLIC)) { res.writeHead(403); return res.end(); }
  fs.readFile(file, (err, buf) => {
    if (err) { res.writeHead(404); return res.end("Not found"); }
    res.writeHead(200, { "Content-Type": TYPES[path.extname(file)] || "application/octet-stream" });
    res.end(buf);
  });
});

server.listen(PORT, "127.0.0.1", () => console.log(`Idea Bubbles running at http://localhost:${PORT}`));
