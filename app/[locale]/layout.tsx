import '@/styles/global.css';
import type { Viewport } from 'next';
import { draftMode } from 'next/headers';
import { toNextMetadata } from 'react-datocms/seo';
import ContentLink from '@/components/datocms/ContentLink';
import DraftModeToggle from '@/components/datocms/DraftModeToggle';
import UiStringsProvider from '@/components/i18n/UiStringsProvider';
import CustomColor from '@/components/layout/CustomColor';
import FramedMark from '@/components/layout/FramedMark';
import InstantHistoryScroll from '@/components/layout/InstantHistoryScroll';
import { TagFragment } from '@/lib/datocms/commonFragments';
import { executeQuery } from '@/lib/datocms/executeQuery';
import { graphql } from '@/lib/datocms/graphql';
import { toLanguageTag } from '@/lib/i18n/languageTag';
import { requireSiteLocale } from '@/lib/i18n/locales';
import { primeUiStrings } from '@/lib/i18n/uiStrings/load';
import { fontVariables } from '@/styles/fonts';
import type { GlobalPageProps } from '@/utils/globalPageProps';

type Props = GlobalPageProps & {
  children: React.ReactNode;
};

const query = graphql(
  /* GraphQL */ `
    query LocaleLayoutQuery {
      _site {
        faviconMetaTags {
          ...TagFragment
        }
      }
      layout {
        mainColor {
          red
          blue
          green
        }
      }
    }
  `,
  [TagFragment],
);

// Light and dark follow the visitor's system setting (styles/tokens.css): the meta tag lets
// the browser paint its own UI and the first frame in the right scheme, and the theme colours
// (the page colour of each) tint the mobile browser bar to match
export const viewport: Viewport = {
  colorScheme: 'light dark',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#17161b' },
  ],
};

// Every page gets the favicon set in the DatoCMS project settings
// Every page reads the visitor's API token from the request (see
// lib/datocms/apiToken.ts), so none can be rendered ahead of time
export const dynamic = 'force-dynamic';

export async function generateMetadata() {
  const { isEnabled: isDraft } = await draftMode();
  const data = await executeQuery(query, { includeDrafts: isDraft });
  return toNextMetadata(data._site.faviconMetaTags);
}

/**
 * Validates the locale and renders <html lang> for it, with what every page
 * shares: the accent color, the Draft Mode toggle and, in Draft Mode, Content Link
 */
export default async function LocaleLayout({ children, params }: Props) {
  const { isEnabled: isDraft } = await draftMode();
  const locale = await requireSiteLocale((await params).locale);

  const data = await executeQuery(query, { includeDrafts: isDraft });
  // Fills the request store, and hands the same texts to the browser through the provider
  const dictionary = await primeUiStrings(locale, isDraft);

  return (
    <html
      lang={toLanguageTag(locale)}
      className={fontVariables}
      // Browser extensions add their own classes and attributes to <html> before React loads;
      // this only silences the mismatch warning for this one element, not for its children
      suppressHydrationWarning
      // Next scrolls to the top inside the navigation commit only with this attribute; never remove it
      data-scroll-behavior="smooth"
      // Inline on purpose: React drops the root from a route's view transition when only the page
      // boundaries changed, so the footer and the announcement would pop over the fading page.
      // Named here, they crossfade instead (React only cancels an empty inline name)
      style={{ viewTransitionName: 'root' }}
    >
      <body className="font-sans">
        <FramedMark />
        {/* Without a Layout record, the default accent of styles/tokens.css (#4a6cf7) */}
        <CustomColor
          r={data.layout?.mainColor.red ?? 74}
          g={data.layout?.mainColor.green ?? 108}
          b={data.layout?.mainColor.blue ?? 247}
        />
        {isDraft && <ContentLink />}
        <UiStringsProvider locale={locale} dictionary={dictionary}>
          {children}
          <DraftModeToggle isDraft={isDraft} locale={locale} />
        </UiStringsProvider>
        <InstantHistoryScroll />
      </body>
    </html>
  );
}
