
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type RouteContext = {
    params: Promise<{ path: string[] }> | { path: string[] };
};

async function proxyAPI(
    request: Request,
    context: RouteContext
): Promise<Response> {
    const { path = [] } = await context.params;

    const route = path.join('/');
    const method = request.method.toUpperCase();

    // Only allow the API routes that Lowest actually uses.
    const allowed =
        (method === 'GET' &&
            ['health', 'status', 'stats', 'outages'].includes(route)) ||
        (method === 'POST' &&
            ['outages', 'validate-key'].includes(route)) ||
        (method === 'PATCH' &&
            /^outages\/[\w-]+$/.test(route));

    if (!allowed) {
        return Response.json(
            { error: 'Route or method not allowed' },
            { status: 404 }
        );
    }

    const backend = process.env.LOWEST_API_URL?.trim();

    if (!backend) {
        console.error('[Lowest Proxy] LOWEST_API_URL is not configured');

        return Response.json(
            { error: 'Backend API is not configured' },
            { status: 503 }
        );
    }

    try {
        const encodedPath = path
            .map(segment => encodeURIComponent(segment))
            .join('/');

        const target = new URL(
            encodedPath,
            `${backend.replace(/\/+$/, '')}/`
        );

        target.search = new URL(request.url).search;

        const headers = new Headers();

        for (const header of [
            'accept',
            'content-type',
            'authorization',
            'x-api-key'
        ]) {
            const value = request.headers.get(header);

            if (value) {
                headers.set(header, value);
            }
        }

        const options: RequestInit = {
            method,
            headers,
            cache: 'no-store',
            redirect: 'manual',
            signal: AbortSignal.timeout(15000)
        };

        if (method !== 'GET' && method !== 'HEAD') {
            options.body = await request.arrayBuffer();
        }

        const response = await fetch(target, options);

        const responseHeaders = new Headers();
        const contentType = response.headers.get('content-type');

        if (contentType) {
            responseHeaders.set('content-type', contentType);
        }

        responseHeaders.set('cache-control', 'no-store');

        return new Response(response.body, {
            status: response.status,
            headers: responseHeaders
        });

    } catch (error) {
        console.error('[Lowest Proxy] Request failed:', error);

        const timedOut =
            error instanceof Error &&
            error.name === 'TimeoutError';

        return Response.json(
            {
                error: timedOut
                    ? 'Backend API timeout'
                    : 'Could not connect to Backend API'
            },
            { status: timedOut ? 504 : 502 }
        );
    }
}

export const GET = proxyAPI;
export const POST = proxyAPI;
export const PATCH = proxyAPI;
