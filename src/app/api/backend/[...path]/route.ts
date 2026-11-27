import { NextRequest } from 'next/server';

export const dynamic = 'force-dynamic';

const internalApiUrl = () =>
  (process.env.INTERNAL_API_URL || 'http://127.0.0.1:3006').replace(/\/+$/, '');

async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname.replace(/^\/api\/backend\/?/, '');
  const target = `${internalApiUrl()}/${path}${request.nextUrl.search}`;
  const headers = new Headers(request.headers);
  headers.delete('host');
  headers.delete('connection');
  headers.delete('content-length');

  const hasBody = request.method !== 'GET' && request.method !== 'HEAD';
  const upstream = await fetch(target, {
    method: request.method,
    headers,
    body: hasBody ? await request.arrayBuffer() : undefined,
    cache: 'no-store',
    redirect: 'manual',
  });

  const responseHeaders = new Headers(upstream.headers);
  responseHeaders.delete('connection');
  responseHeaders.delete('content-length');
  responseHeaders.delete('transfer-encoding');
  return new Response(upstream.body, {
    status: upstream.status,
    statusText: upstream.statusText,
    headers: responseHeaders,
  });
}

export const GET = proxy;
export const POST = proxy;
export const PUT = proxy;
export const PATCH = proxy;
export const DELETE = proxy;
export const OPTIONS = proxy;
