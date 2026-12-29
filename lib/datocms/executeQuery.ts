import { executeQuery as libExecuteQuery } from '@datocms/cda-client';
import type { TadaDocumentNode } from 'gql.tada';
import { getApiToken, getBaseEditingUrl } from './apiToken';

type ExecuteQueryOptions<Variables> = {
  variables?: Variables;
  /** Read draft content (Draft Mode) instead of the published one */
  includeDrafts?: boolean;
  /** The project's API token; defaults to the one of the current request */
  apiToken?: string;
};

/**
 * The options that select the project, and published content or drafts. The
 * pages and the real-time route (/api/realtime-subscriptions) use the same ones.
 *
 * The API token can also read drafts. Only `includeDrafts` selects published or
 * draft content.
 *
 * With `includeDrafts`, the query also turns on Content Link: text fields then
 * carry invisible stega markers, so editors can hold Alt/Option and click any
 * text to open the matching field in DatoCMS.
 */
export async function contentOptions(token: string, includeDrafts = false) {
  const baseEditingUrl = includeDrafts
    ? await getBaseEditingUrl(token)
    : undefined;

  return {
    token,
    includeDrafts,
    excludeInvalid: true,
    ...(baseEditingUrl ? { contentLink: 'v1' as const, baseEditingUrl } : {}),
  };
}

/**
 * Runs a GraphQL query against the DatoCMS Content Delivery API, with the API
 * token of the demo project the visitor came from (see apiToken.ts).
 *
 * Nothing is cached: demo projects have no webhook to tell this site when
 * their content changes, and every visitor edits a different project.
 */
export async function executeQuery<Result, Variables>(
  query: TadaDocumentNode<Result, Variables>,
  options?: ExecuteQueryOptions<Variables>,
): Promise<Result> {
  const token = options?.apiToken ?? (await getApiToken());

  return libExecuteQuery(query, {
    ...(await contentOptions(token, options?.includeDrafts)),
    variables: options?.variables,
    requestInitOptions: { cache: 'no-store' },
  });
}
