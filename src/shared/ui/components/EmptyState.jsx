import React from 'react';
import { cn } from '@shared/lib/utils/cn';

/**
 * EmptyState — reusable, presentation-only empty/placeholder card.
 *
 * Visual System v2.0:
 *  - Fluid width `w-full max-w-[420px]` (equivalent to `min(100%, 420px)`,
 *    aligned with `.clinerules` §5 and Doc 04); never overflows a 360–390px
 *    viewport.
 *  - Optional Lucide icon badge (pass `icon`), title, description, a primary CTA
 *    (>= 44x44px tap target) and an optional secondary action slot.
 *  - Pure presentation: every string is passed via props (no i18n coupling, no
 *    hardcoded domain copy). No serif fonts, no `backdrop-filter` blur (GPU
 *    budget).
 *
 * The `Icon` / `CtaIcon` bindings are destructured INSIDE the body (from
 * `props`) so they are `const` variables — the project's `no-unused-vars`
 * setup ignores `^[A-Z_]` vars but not JSX-only parameters, so this keeps
 * `npx eslint` at 0/0 while `<Icon />` still renders.
 *
 * @param {object} props
 * @param {React.ComponentType<{ size?: number, className?: string, 'aria-hidden'?: boolean | 'true' }>} [props.icon] - Lucide icon for the badge.
 * @param {React.ReactNode} props.title - Concise headline (required).
 * @param {React.ReactNode} [props.description] - Supporting copy.
 * @param {string} [props.ctaLabel] - Primary CTA label; CTA renders only when both `ctaLabel` and `onCtaClick` are set.
 * @param {() => void} [props.onCtaClick] - Primary CTA handler.
 * @param {React.ComponentType<{ size?: number, className?: string }>} [props.ctaIcon] - Optional icon rendered inside the CTA.
 * @param {boolean} [props.ctaDisabled] - Renders the CTA disabled (e.g. read-only mode).
 * @param {React.ReactNode} [props.secondaryAction] - Optional secondary action slot.
 * @param {string} [props.className] - Extra classes merged onto the card.
 * @param {string} [props.testId] - Root `data-testid` (default `'empty-state'`).
 * @param {'accent' | 'teal' | 'charcoal'} [props.iconTone] - Icon badge tone.
 */
export default function EmptyState(props) {
  const {
    icon: Icon,
    title,
    description,
    ctaLabel,
    onCtaClick,
    ctaIcon: CtaIcon,
    ctaDisabled = false,
    secondaryAction,
    className = '',
    testId = 'empty-state',
    iconTone = 'accent',
  } = props;

  const toneClasses = {
    accent: 'bg-atomicTangerine/10 text-atomicTangerine',
    teal: 'bg-mutedTeal/10 text-mutedTeal',
    charcoal: 'bg-charcoalBlue/10 text-charcoalBlue',
  };
  const toneClass = toneClasses[iconTone] || toneClasses.accent;
  const showCta = Boolean(ctaLabel && onCtaClick);

  return (
    <div
      data-testid={testId}
      className={cn(
        'w-full max-w-[420px] mx-auto box-border bg-white rounded-[24px] border border-slate-200/80 shadow-[0_4px_20px_rgba(0,0,0,0.05)] p-8 text-center flex flex-col items-center justify-center',
        className
      )}
    >
      {Icon && (
        <div
          className={cn(
            'w-14 h-14 rounded-2xl flex items-center justify-center mb-5 shrink-0',
            toneClass
          )}
        >
          <Icon aria-hidden="true" size={28} strokeWidth={1.75} />
        </div>
      )}

      <h3 className="w-full font-heading font-extrabold text-slate-800 text-lg md:text-xl tracking-tight leading-snug">
        {title}
      </h3>

      {description && (
        <p className="mt-3 w-full font-sans text-slate-500 text-sm md:text-base leading-relaxed">
          {description}
        </p>
      )}

      {showCta && (
        <button
          type="button"
          onClick={onCtaClick}
          disabled={ctaDisabled}
          className={cn(
            'mt-6 min-h-[44px] min-w-[min(100%,200px)] rounded-full bg-atomicTangerine text-white font-bold px-6 py-2.5 shadow-md transition-all inline-flex items-center justify-center gap-2 whitespace-nowrap',
            ctaDisabled
              ? 'opacity-55 cursor-not-allowed'
              : 'hover:bg-[#e85a26] hover:shadow-lg cursor-pointer active:scale-[0.98]'
          )}
        >
          {CtaIcon && <CtaIcon size={16} />}
          <span>{ctaLabel}</span>
        </button>
      )}

      {secondaryAction && (
        <div className="mt-3 w-full flex justify-center">{secondaryAction}</div>
      )}
    </div>
  );
}
