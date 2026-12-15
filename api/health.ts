export default function handler(req: any, res: any) {
  res.setHeader?.('Cache-Control', 'no-store');
  if (req?.method && req.method !== 'GET' && req.method !== 'HEAD') {
    return res.status(405).json({ status: 'error', error: 'Method not allowed' });
  }
  return res.status(200).json({
    status: 'ok',
    service: 'nihongo-n2-master',
    timestamp: new Date().toISOString(),
  });
}
