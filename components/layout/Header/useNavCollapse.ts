'use client';

import { useLayoutEffect, useRef, useState } from 'react';

/** Room the inline nav keeps after its last item; with less it hands over to the menu button */
const NAV_SLACK = 40;

/**
 * The inline nav shows from 1024px, but the CMS decides how many items it
 * holds: when they don't fit, the header collapses to the menu button at
 * any width. While collapsed, the nav stays laid out (invisible) so the
 * inline layout can still be measured and restored as soon as it fits again.
 * The language menu and the menu button sit out of flow at the row's end, so
 * the room the nav has is the same in both states.
 *
 * Returns the collapsed state and the refs of the two elements it measures.
 */
export function useNavCollapse() {
  const [collapsed, setCollapsed] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  useLayoutEffect(() => {
    const nav = navRef.current;
    const list = listRef.current;
    if (!nav || !list) return;

    const measure = () => {
      // Below 1024px the nav is not rendered and the header is in its menu layout anyway
      if (!nav.getClientRects().length) return;
      setCollapsed(
        list.getBoundingClientRect().width + NAV_SLACK >
          nav.getBoundingClientRect().width,
      );
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(nav);
    observer.observe(list);
    return () => observer.disconnect();
  }, []);

  return { collapsed, navRef, listRef };
}
