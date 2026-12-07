// Điểm vào Vercel Serverless Function cho toàn bộ API /api/* (Cổ Việt Backend)
import app from '../server/api-app.mjs';

export default function handler(req, res) {
  const parsed = new URL(req.url || '/', 'http://localhost');
  const forwarded = parsed.searchParams.get('__path');
  if (forwarded) {
    parsed.searchParams.delete('__path');
    const cleanPath = forwarded.startsWith('/') ? forwarded : `/${forwarded}`;
    const qs = parsed.searchParams.toString();
    req.url = qs ? `${cleanPath}?${qs}` : cleanPath;
  }
  return app(req, res);
}
