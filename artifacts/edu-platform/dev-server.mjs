/**
 * EduMisr Development Proxy Server
 * Starts an HTTP proxy on PORT immediately (detected by workflow health check),
 * then spawns Vite on PORT+1 internally.
 * Returns 200 loading page while Vite is warming up.
 */
import http from "http";
import net from "net";
import { spawn } from "child_process";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const outerPort = Number(process.env.PORT) || 21607;
const innerPort = outerPort + 1;
const basePath = process.env.BASE_PATH || "/";

let viteReady = false;

console.log(`🚀 EduMisr dev proxy: outer=${outerPort} → vite=${innerPort}`);

// ─── Spawn Vite on innerPort ──────────────────────────────────────────────────
const viteEnv = {
  ...process.env,
  PORT: String(innerPort),
  BASE_PATH: basePath,
};

const vite = spawn(
  "pnpm",
  ["--filter", "@workspace/edu-platform", "exec", "vite", "dev"],
  { env: viteEnv, stdio: "inherit", cwd: path.join(__dirname, "../..") }
);

vite.on("exit", (code) => {
  console.log(`Vite exited with code ${code}`);
  process.exit(code ?? 0);
});

// Poll until Vite's port is open
function pollVite() {
  const sock = net.connect(innerPort, "127.0.0.1");
  sock.on("connect", () => {
    sock.destroy();
    viteReady = true;
    console.log(`✅ Vite ready on ${innerPort}, proxy now fully forwarding`);
  });
  sock.on("error", () => {
    if (!viteReady) setTimeout(pollVite, 200);
  });
}
setTimeout(pollVite, 500);

// ─── Loading HTML shown before Vite is warm ──────────────────────────────────
const LOADING_HTML = `<!DOCTYPE html><html><head><meta charset="utf-8">
<title>EduMisr — Starting…</title>
<meta http-equiv="refresh" content="1">
<style>body{font-family:system-ui,sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;margin:0;background:#f8fafc;}
.loader{text-align:center;}.spinner{width:48px;height:48px;border:4px solid #e2e8f0;border-top-color:#2563eb;border-radius:50%;animation:spin .8s linear infinite;margin:0 auto 16px;}
@keyframes spin{to{transform:rotate(360deg)}}</style></head>
<body><div class="loader"><div class="spinner"></div><p style="color:#64748b;font-size:14px">EduMisr is starting…</p></div></body></html>`;

// ─── HTTP proxy ───────────────────────────────────────────────────────────────
const server = http.createServer((req, res) => {
  if (!viteReady) {
    res.writeHead(200, { "Content-Type": "text/html" });
    return res.end(LOADING_HTML);
  }
  const proxyReq = http.request(
    {
      hostname: "127.0.0.1",
      port: innerPort,
      path: req.url,
      method: req.method,
      headers: { ...req.headers, host: `localhost:${innerPort}` },
    },
    (proxyRes) => {
      res.writeHead(proxyRes.statusCode ?? 200, proxyRes.headers);
      proxyRes.pipe(res, { end: true });
    }
  );
  proxyReq.on("error", (err) => {
    if (!res.headersSent) res.writeHead(502);
    res.end("Proxy error: " + err.message);
  });
  req.pipe(proxyReq, { end: true });
});

// ─── WebSocket passthrough (Vite HMR) ────────────────────────────────────────
server.on("upgrade", (req, socket, head) => {
  const upstream = net.connect(innerPort, "127.0.0.1", () => {
    const lines = [`${req.method} ${req.url} HTTP/1.1`];
    for (const [k, v] of Object.entries(req.headers)) lines.push(`${k}: ${v}`);
    lines.push("", "");
    upstream.write(lines.join("\r\n"));
    if (head?.length) upstream.write(head);
    upstream.pipe(socket);
    socket.pipe(upstream);
  });
  upstream.on("error", () => socket.destroy());
  socket.on("error", () => upstream.destroy());
});

// ─── Listen immediately so workflow detects port right away ──────────────────
server.listen(outerPort, "0.0.0.0", () => {
  console.log(`✅ Proxy listening on ${outerPort} — returns 200 while Vite warms up`);
});

// ─── Graceful shutdown ────────────────────────────────────────────────────────
const shutdown = () => {
  vite.kill("SIGTERM");
  server.close();
  process.exit(0);
};
process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
