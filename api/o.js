/* ============================================================
   /api/o — email open pixel for the Outreach Console.

   Outreach emails include a 1x1 image pointing here, e.g.
   https://www.studiovincent.co/api/o?c=w6xaaj.mf3k2a
   When the email is opened and images load, this records a
   Web Analytics pageview on /o/<code> (the same analytics the
   /to/<code> tracked links already use) and returns a clear gif.

   Gmail fetches images through its proxy once, so this mostly
   counts the first open. Apple Mail Privacy Protection can load
   images without a real open, so treat it as a signal only.
   ============================================================ */

const GIF = Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64');

export default async function handler(req, res) {
  const raw = (req.query && req.query.c) || '';
  const code = String(Array.isArray(raw) ? raw[0] : raw).replace(/[^a-zA-Z0-9._-]/g, '').slice(0, 60);

  if (code) {
    try {
      await fetch('https://www.studiovincent.co/_vercel/insights/view', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Origin': 'https://www.studiovincent.co',
          'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36'
        },
        body: JSON.stringify({
          o: 'https://www.studiovincent.co/o/' + code,
          sv: '0.1.3',
          sdkn: '@vercel/analytics',
          sdkv: '1.5.0',
          ts: Date.now(),
          r: ''
        }),
        signal: AbortSignal.timeout(2500)
      });
    } catch (e) {
      // Never break the image if analytics is slow or down.
    }
  }

  res.setHeader('Content-Type', 'image/gif');
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.setHeader('X-Robots-Tag', 'noindex');
  res.status(200).send(GIF);
}
