import type { TadaDocumentNode } from 'gql.tada';
import type { ReactNode } from 'react';
import type { ResolvedGlobalPageProps } from '@/utils/globalPageProps';

/** A route's Content component: the page props plus the query result as `data` */
export type ContentComponent<
  PageProps extends ResolvedGlobalPageProps,
  Result = unknown,
> = (props: PageProps & { data: Result }) => ReactNode;

/** A route's RealTime component: the page props plus the query, its variables and the content to start from */
export type RealtimeComponent<
  PageProps extends ResolvedGlobalPageProps,
  Result = unknown,
  Variables = Record<string, unknown>,
> = (props: {
  pageProps: PageProps;
  query: TadaDocumentNode<Result, Variables>;
  variables: Variables;
  initialData: Result;
}) => ReactNode;
