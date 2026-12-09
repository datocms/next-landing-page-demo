import type { CSSProperties } from 'react';
import { uiString } from '@/lib/i18n/uiStrings';
import { cn } from '@/utils/cn';
import styles from './Rating.module.css';

type Props = {
  /** The rating; fractions round to the nearest whole */
  value: number;
  max?: number;
  locale: string;
  /** light: white stars, for an accent or navy fill */
  tone?: 'default' | 'light';
  /** Content Link target in Draft Mode: the record's rating field */
  editUrl?: string;
  /** Placement only */
  className?: string;
};

/**
 * A rating as a row of stars (one element, Rating.module.css), with the value in
 * words for screen readers ("5 out of 5")
 */
const Rating = ({
  value,
  max = 5,
  locale,
  tone = 'default',
  editUrl,
  className,
}: Props) => {
  const filled = Math.max(0, Math.min(max, Math.round(value)));

  return (
    <span
      data-datocms-content-link-url={editUrl}
      className={cn(
        styles.stars,
        tone === 'light' ? styles.light : styles.default,
        className,
      )}
      style={{ '--filled': filled, '--max': max } as CSSProperties}
    >
      <span className="sr-only">
        {uiString(locale, 'ratingOutOf', { value: filled, max })}
      </span>
    </span>
  );
};

export default Rating;
