const http = require('http');
const os = require('os');

const PORT = process.env.PORT || 3000;

const page = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Mubassir | DevOps Dashboard</title>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: system-ui, sans-serif; min-height: 100vh; display: flex;
         align-items: center; justify-content: center; padding: 20px; color: #fff;
         background: linear-gradient(135deg, #0f172a, #1e1b4b, #312e81); }
  main { max-width: 720px; width: 100%; text-align: center; }
  .badge { display: inline-block; padding: 6px 16px; border-radius: 99px;
           background: #064e3b; color: #6ee7b7; font-size: 14px; }
  h1 { font-size: 40px; margin: 20px 0 8px; }
  p { color: #a5b4fc; }
  .grid { display: grid; gap: 16px; margin-top: 32px;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); }
  .card { padding: 24px; border-radius: 16px; background: rgba(255,255,255,0.08);
          border: 1px solid rgba(255,255,255,0.15); transition: transform .2s; }
  .card:hover { transform: translateY(-6px); }
  .card b { display: block; font-size: 20px; margin-top: 8px; word-break: break-all; }
</style>
</head>
<body>
<main>
  <span class="badge">&#9679; Server Online</span>
  <h1>Hello from Ansible!</h1>
  <p>Deployed by Mubassir</p>
  <div class="grid">
    <div class="card">Server<b id="host">...</b></div>
    <div class="card">App Uptime<b id="uptime">...</b></div>
    <div class="card">Node.js<b id="node">...</b></div>
  </div>
</main>
<script>
  async function load() {
    const d = await (await fetch('/api/status')).json();
    document.getElementById('host').textContent = d.host;
    document.getElementById('uptime').textContent = d.uptime + ' sec';
    document.getElementById('node').textContent = d.node;
  }
  load();
  setInterval(load, 1000);
</script>
</body>
</html>`;

http.createServer((req, res) => {
  if (req.url === '/api/status') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({
      host: os.hostname(),
      uptime: Math.floor(process.uptime()),
      node: process.version
    }));
  }
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(page);
}).listen(PORT, '0.0.0.0', () => console.log('Server running on port ' + PORT));
