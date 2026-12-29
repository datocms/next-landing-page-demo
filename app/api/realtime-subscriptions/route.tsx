import {
  createChannel,
  RequestRefusedError,
  TooManyRequestsError,
} from 'datocms-listen';
import { draftMode } from 'next/headers';
import type { NextRequest } from 'next/server';
import { contentOptions } from '@/lib/datocms/executeQuery';

// A channel URL expires after some seconds: do not cache the response
export const dynamic = 'force-dynamic';

/**
 * Opens a channel of the DatoCMS Real-time Updates API for the browser, which
 * calls this route in Draft Mode (lib/datocms/realtime). The API token stays
 * here: the browser gets only the URL of the channel.
 *
 * The browser sends the query and its variables. The Draft Mode session, not
 * the request body, selects published content or drafts.
 */
export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);

  if (typeof body?.query !== 'string') {
    return Response.json({ error: 'Missing query' }, { status: 400 });
  }

  const { isEnabled: includeDrafts } = await draftMode();

  try {
    const { url } = await createChannel(body.query, {
      ...contentOptions(includeDrafts),
      variables: body.variables,
    });

    return Response.json({ url });
  } catch (error) {
    // The browser tries again after a 429, and stops after the other statuses
    if (
      error instanceof TooManyRequestsError ||
      error instanceof RequestRefusedError
    ) {
      const { status, headers } = error.response;
      const retryAfter = headers.get('Retry-After');

      return new Response(null, {
        status,
        headers: retryAfter ? { 'Retry-After': retryAfter } : {},
      });
    }

    console.error(error);

    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
}
