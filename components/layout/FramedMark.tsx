'use client';

/** Marks <html data-framed> when another page frames this one */
const MARK_FRAMED =
  "if(window.self!==window.top)document.documentElement.dataset.framed=''";

/**
 * In DatoCMS the site is shown inside a frame: the Visual Editing tab and the
 * preview sidebar. There the editor already draws the edges, so the page drops
 * its own scrollbar and floating Draft Mode button (styles/base.css), which
 * would otherwise add a second track and border beside the editor's, and its
 * full-width panels run edge to edge at every width (styles/tokens.css).
 *
 * An inline script, so the mark is on <html> before the first paint (<html>
 * carries suppressHydrationWarning). As the Next.js guide on preventing a
 * flash before hydration does, the client renders it as inert text: React
 * warns about rendering a script, and the mark stays on <html> anyway.
 */
export default function FramedMark() {
  return (
    <script
      type={typeof window === 'undefined' ? 'text/javascript' : 'text/plain'}
      suppressHydrationWarning
      // biome-ignore lint/security/noDangerouslySetInnerHtml: a constant script of this file
      dangerouslySetInnerHTML={{ __html: MARK_FRAMED }}
    />
  );
}
