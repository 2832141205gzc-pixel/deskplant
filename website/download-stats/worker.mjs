const siteOrigin = 'https://2832141205gzc-pixel.github.io'
const events = new Set(['cnb-started', 'backup-started', 'backup-verified'])

let schemaReady

function initializeDatabase(db) {
  schemaReady ??= db.prepare(`
    CREATE TABLE IF NOT EXISTS download_counts (
      event TEXT PRIMARY KEY CHECK(event IN ('cnb-started', 'backup-started', 'backup-verified')),
      total INTEGER NOT NULL
    )
  `).run().catch(error => {
    schemaReady = undefined
    throw error
  })
  return schemaReady
}

function dashboard(counts) {
  const cnb = counts['cnb-started'] ?? 0
  const backup = counts['backup-started'] ?? 0
  const verified = counts['backup-verified'] ?? 0
  const format = number => number.toLocaleString('zh-CN')
  return `<!doctype html>
<html lang="zh-CN">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>DeskPlant 官网下载统计</title>
<style>
  body { margin: 0; background: #f9f7ee; color: #1e3f32; font: 1rem/1.6 system-ui, sans-serif; }
  main { max-width: 40rem; margin: 8vh auto; padding: 1.5rem; }
  dl { display: grid; grid-template-columns: 1fr auto; margin: 2rem 0; border-top: 1px solid #ccd8ca; }
  dt, dd { padding-block: .8rem; border-bottom: 1px solid #ccd8ca; }
  dd { margin: 0; padding-inline-start: 1rem; font-weight: 700; font-variant-numeric: tabular-nums; }
  a, button { color: inherit; }
  button { padding: .5rem 1rem; font: inherit; background: #fff; border: 1px solid currentColor; border-radius: .5rem; cursor: pointer; }
</style>
<main>
  <h1>DeskPlant 官网下载统计</h1>
  <p>累计统计接入后通过官网发起的 Windows 版软件下载。</p>
  <dl>
    <dt>下载发起总次数</dt><dd>${format(cnb + backup)}</dd>
    <dt>国内下载发起</dt><dd>${format(cnb)}</dd>
    <dt>备用下载发起</dt><dd>${format(backup)}</dd>
    <dt>备用下载中，已完整接收并校验</dt><dd>${format(verified)}</dd>
  </dl>
  <p>国内下载由 CNB 处理，官网只能记录发起。通过文件直链进行的下载、园丁指南和分享卡均不计入。</p>
  <form><button type="submit">刷新数据</button></form>
  <p><a href="${siteOrigin}/deskplant/#download">回到 DeskPlant 官网</a></p>
</main>
</html>`
}

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url)
    if (request.method === 'POST' && pathname === '/events') {
      if (request.headers.get('Origin') !== siteOrigin) return new Response(null, { status: 403 })
      const event = await request.text()
      if (!events.has(event)) return new Response(null, { status: 400 })

      await initializeDatabase(env.DB)

      await env.DB.prepare(
        'INSERT INTO download_counts (event, total) VALUES (?1, 1) ON CONFLICT(event) DO UPDATE SET total = total + 1',
      ).bind(event).run()

      return new Response(null, { status: 204, headers: { 'Access-Control-Allow-Origin': siteOrigin } })
    }

    if (request.method === 'GET' && pathname === '/') {
      await initializeDatabase(env.DB)
      const { results } = await env.DB.prepare('SELECT event, total FROM download_counts').all()
      const counts = Object.fromEntries(results.map(({ event, total }) => [event, total]))
      return new Response(dashboard(counts), {
        headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' },
      })
    }

    return new Response(null, { status: 404 })
  },
}
