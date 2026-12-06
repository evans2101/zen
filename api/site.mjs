import { handleRequest } from '../server.mjs';

export default function site(req, res) {
  const publicUrl = new URL(req.url, 'http://localhost');
  const rewrittenPath = publicUrl.searchParams.get('__alan_path');
  publicUrl.searchParams.delete('__alan_path');

  if (publicUrl.pathname === '/api/site' && rewrittenPath !== null) {
    publicUrl.pathname = '/' + rewrittenPath.replace(/^\/+/, '');
  }

  return handleRequest(req, res, { hosted: true, url: publicUrl });
}
