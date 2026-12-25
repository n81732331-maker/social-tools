const http = require("http"), fs = require("fs"), path = require("path"),
  os = require("os"), crypto = require("crypto"), { execFile } = require("child_process");

const TMP = path.join(os.tmpdir(), "vdl");
fs.mkdirSync(TMP, { recursive: true });
const YTDLP = path.join(__dirname, process.platform === "win32" ? "yt-dlp.exe" : "yt-dlp");
const ALLOWED = ["youtube.com", "youtu.be", "facebook.com", "fb.watch", "instagram.com",
  "tiktok.com", "x.com", "twitter.com", "vimeo.com", "dailymotion.com"];

const allowed = url => {
  try {
    const u = new URL(url), h = u.hostname;
    return ["http:", "https:"].includes(u.protocol) && ALLOWED.some(d => h === d || h.endsWith("." + d));
  } catch { return false; }
};
const json = (res, code, data) => {
  res.writeHead(code, { "Content-Type": "application/json" });
  res.end(JSON.stringify(data));
};
const cleanup = () => {
  for (const n of fs.readdirSync(TMP)) {
    const d = path.join(TMP, n);
    if (Date.now() - fs.statSync(d).mtimeMs > 3600000) fs.rmSync(d, { recursive: true, force: true });
  }
};

function download(res, url, q) {
  cleanup();
  const job = crypto.randomBytes(16).toString("hex"), out = path.join(TMP, job);
  fs.mkdirSync(out);
  const args = ["--no-playlist", "--max-filesize", "500M", "--js-runtimes", "node:" + process.execPath,
    "-o", path.join(out, "%(title).80s.%(ext)s")];
  if (q === "audio") args.push("-f", "ba/b", "-x", "--audio-format", "mp3");
  else {
    const h = ["1080", "720", "480"].includes(q) ? q : "720";
    args.push("-f", `bv*[height<=${h}]+ba/b[height<=${h}]/b`,
      "-S", "res,vcodec:h264,acodec:aac", "--merge-output-format", "mp4");
  }
  execFile(YTDLP, [...args, "--", url], { timeout: 600000, maxBuffer: 1e7 }, (err, so, se) => {
    if (err || !fs.readdirSync(out).length) {
      fs.rmSync(out, { recursive: true, force: true });
      return json(res, 500, { error: (se || err?.message || "File 500MB se bari hai.").slice(-200) });
    }
    json(res, 200, { file: "/file/" + job });
  });
}

http.createServer((req, res) => {
  if (req.method === "GET" && req.url === "/") {
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    return fs.createReadStream(path.join(__dirname, "downloader.html")).pipe(res);
  }
  if (req.method === "POST" && req.url === "/api/download" &&
      req.headers["content-type"] === "application/json") {
    let body = "";
    req.on("data", c => { body += c; if (body.length > 5000) req.destroy(); });
    return req.on("end", () => {
      let d;
      try { d = JSON.parse(body); } catch { return json(res, 400, { error: "Ghalat request." }); }
      if (!allowed(d?.url)) return json(res, 400, { error: "Ye link supported nahi hai." });
      download(res, d.url, d.quality);
    });
  }
  const m = req.url.match(/^\/file\/([a-f0-9]{32})$/);
  const dir = m && path.join(TMP, m[1]);
  if (dir && fs.existsSync(dir)) {
    const name = fs.readdirSync(dir)[0];
    if (name) {
      res.writeHead(200, { "Content-Type": "application/octet-stream",
        "Content-Disposition": "attachment; filename*=UTF-8''" + encodeURIComponent(name).replace(/'/g, "%27") });
      return fs.createReadStream(path.join(dir, name)).pipe(res);
    }
  }
  res.writeHead(404).end("Not found");
}).listen(5000, "127.0.0.1", () => console.log("http://127.0.0.1:5000"));
