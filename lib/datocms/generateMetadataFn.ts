import type { TadaDocumentNode } from 'gql.tada';
import type { Metadata } from 'next';
import {
  type SeoOrFaviconTag,
  type TitleMetaLinkTag,
  toNextMetadata,
} from 'react-datocms/seo';
import { primeUiStrings } from '@/lib/i18n/uiStrings/load';
import type {
  GlobalPageProps,
  ResolvedGlobalPageProps,
} from '@/utils/globalPageProps';
import { executeQuery } from './executeQuery';
import { type BuildVariablesFn, resolveRouteContext } from './routeContext';

/**
 * Builds a route's `generateMetadata`: it runs the same query as the page and
 * turns the SEO tags DatoCMS returns (`_seoMetaTags`) into Next.js metadata.
 * Outside Draft Mode the second run is answered by the Data Cache.
 */
export function generateMetadataFn<
  PageProps extends ResolvedGlobalPageProps,
  Result = unknown,
  Variables = Record<string, unknown>,
>(options: {
  query: TadaDocumentNode<Result, Variables>;
  buildVariables?: BuildVariablesFn<PageProps, Variables>;
  pickSeoMetaTags: (
    data: Result,
  ) => TitleMetaLinkTag[] | SeoOrFaviconTag[] | undefined;
}) {
  return async function generateMetadata(
    asyncPageProps: GlobalPageProps,
  ): Promise<Metadata> {
    const { pageProps, variables, includeDrafts } = await resolveRouteContext(
      asyncPageProps,
      options.buildVariables,
    );

    // Side by side, as the page does (generatePageComponent)
    const [, data] = await Promise.all([
      primeUiStrings(pageProps.params.locale, includeDrafts),
      executeQuery(options.query, { variables, includeDrafts }),
    ]);
    const tags = options.pickSeoMetaTags(data);

    return tags ? toNextMetadata(tags) : {};
  };
}
