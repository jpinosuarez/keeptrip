import React from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowRight, Calendar, Play, Shuffle, Sparkles } from 'lucide-react';
import { CountryFlag } from '@shared/ui/components/CountryFlag';
import { cn } from '@shared/lib/utils/cn';

/**
 * MemoryCapsuleTrigger — portable "Story Ring" card (Instagram / Google Photos
 * mental model) for the daily Memory Capsule.
 *
 * Self-contained and presentational: it only renders what the engine produced
 * (no Firestore, no DOM side effects) so it can be lifted into the Block 4.6
 * Dashboard redesign unchanged.
 */

const TIER_ONE_MATCH_TYPES = new Set(['exact_day', 'same_month']);

const THEMATIC_BADGE_KEYS = {
  thematic_food: 'memoryCapsule.badges.thematic_food',
  thematic_view: 'memoryCapsule.badges.thematic_view',
  thematic_favorite_stop: 'memoryCapsule.badges.thematic_favorite_stop',
  thematic_companions: 'memoryCapsule.badges.thematic_companions',
  thematic_highlight: 'memoryCapsule.badges.thematic_highlight',
};

const buildKicker = (capsule, t) => {
  const matchType = capsule?.matchType;
  const yearsAgo = Math.max(0, Number(capsule?.yearsAgo) || 0);

  if (matchType === 'exact_day') {
    return {
      Icon: Calendar,
      label: t('memoryCapsule.badges.exactDay', { count: yearsAgo }),
      className: 'bg-[#FF6B35]/20 text-[#FF6B35] border-[#FF6B35]/40',
    };
  }
  if (matchType === 'same_month') {
    return {
      Icon: Calendar,
      label: t('memoryCapsule.badges.sameMonth', { count: yearsAgo }),
      className: 'bg-amber-500/20 text-amber-300 border-amber-400/40',
    };
  }
  return {
    Icon: Sparkles,
    label: t(THEMATIC_BADGE_KEYS[matchType] || THEMATIC_BADGE_KEYS.thematic_highlight),
    className: 'bg-[#45B0A8]/20 text-[#5EEAD4] border-[#45B0A8]/40',
  };
};

const buildChips = (capsule) => {
  const chips = [];

  const pois = Array.isArray(capsule?.pois) ? capsule.pois.filter(Boolean) : [];
  pois.slice(0, 2).forEach((poi) => {
    const label = String(poi?.nombre || '').trim();
    if (label) chips.push(`${poi.emoji || '📍'} ${label}`);
  });

  if (pois.length === 0) {
    const topFood = capsule?.highlights?.topFood;
    const topView = capsule?.highlights?.topView;
    if (topFood) chips.push(`🍽️ ${topFood}`);
    else if (topView) chips.push(`🌅 ${topView}`);
  }

  const companion = Array.isArray(capsule?.companions) ? capsule.companions.find(Boolean) : null;
  if (companion) chips.push(`👥 ${companion}`);

  return chips.filter(Boolean).slice(0, 3);
};

const MemoryCapsuleTrigger = ({
  capsule,
  isSeenToday = false,
  totalCandidates = 0,
  isLoadingStoryPhotos = false,
  onOpenStory,
  onShuffle,
  onOpenTrip,
  className = '',
}) => {
  const { t } = useTranslation('dashboard');

  if (!capsule) return null;

  const isTierOne = TIER_ONE_MATCH_TYPES.has(capsule.matchType);
  const glowColor = isTierOne ? '#FF6B35' : '#45B0A8';
  const kicker = buildKicker(capsule, t);
  const KickerIcon = kicker.Icon;
  const countryCodes = Array.isArray(capsule.countryCodes)
    ? capsule.countryCodes.filter(Boolean).slice(0, 3)
    : [];
  const chips = buildChips(capsule);
  const ringTitle = capsule.stopCity || capsule.tripTitle || '';
  const hasMultipleCandidates = Number(totalCandidates) > 1;
  const handleShuffle = (event) => {
    event.stopPropagation();
    onShuffle?.();
  };

  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-[24px] bg-[#0F172A] text-white border border-slate-800/90 p-4 md:p-5 shadow-[0_8px_30px_rgba(15,23,42,0.12)] transition-colors duration-200 hover:border-[#FF6B35]/60 group',
        className
      )}
      data-testid="memory-capsule-card"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-12 -right-12 w-40 h-40 rounded-full opacity-20"
        style={{ background: `radial-gradient(circle, ${glowColor} 0%, transparent 70%)` }}
      />

      {/* Top row: kicker + flags + shuffle */}
      <div className="relative z-[1] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span
            data-testid="memory-capsule-kicker"
            className={cn(
              'font-mono text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full inline-flex items-center gap-1.5 border whitespace-nowrap truncate',
              kicker.className
            )}
          >
            <KickerIcon size={12} className="shrink-0" aria-hidden="true" />
            <span className="truncate">{kicker.label}</span>
          </span>
          {countryCodes.length > 0 && (
            <span className="flex items-center gap-1 shrink-0" aria-hidden="true">
              {countryCodes.map((code) => (
                <CountryFlag key={code} code={code} size="sm" />
              ))}
            </span>
          )}
        </div>

        {hasMultipleCandidates && (
          <button
            type="button"
            onClick={handleShuffle}
            aria-label={t('memoryCapsule.shuffleTooltip')}
            title={t('memoryCapsule.shuffleTooltip')}
            data-testid="memory-capsule-shuffle"
            className="min-w-[44px] min-h-[44px] w-11 h-11 shrink-0 rounded-full bg-white/10 hover:bg-white/20 active:scale-95 flex items-center justify-center text-slate-200 transition cursor-pointer"
          >
            <Shuffle size={15} />
          </button>
        )}
      </div>

      {/* Core row: story ring + editorial copy */}
      <button
        type="button"
        onClick={() => onOpenStory?.()}
        aria-label={t('memoryCapsule.aria.ring', { title: ringTitle })}
        aria-busy={isLoadingStoryPhotos}
        data-testid="memory-capsule-ring-trigger"
        className="relative z-[1] mt-3 flex w-full items-center gap-3 text-left cursor-pointer bg-transparent border-0 p-0"
      >
        <span
          className={cn(
            'shrink-0 rounded-full p-[3px] relative transition-transform duration-300 group-hover:scale-105',
            'w-[68px] h-[68px] md:w-[76px] md:h-[76px]',
            isSeenToday
              ? 'bg-slate-700 border border-slate-600/80 shadow-none'
              : 'bg-gradient-to-tr from-[#FF6B35] via-[#F59E0B] to-[#45B0A8] shadow-[0_0_20px_rgba(255,107,53,0.35)]'
          )}
          data-ring-state={isSeenToday ? 'seen' : 'unseen'}
          data-testid="memory-capsule-ring"
        >
          <span className="w-full h-full rounded-full overflow-hidden bg-slate-950 border-2 border-[#0F172A] relative flex items-center justify-center">
            {capsule.coverUrl ? (
              <img
                src={capsule.coverUrl}
                alt={ringTitle}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
                data-testid="memory-capsule-cover"
              />
            ) : (
              <span className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-900 to-slate-800">
                <CountryFlag code={countryCodes[0]} size="lg" />
              </span>
            )}
          </span>
          <span
            className={cn(
              'absolute -bottom-0.5 -right-0.5 w-6 h-6 rounded-full flex items-center justify-center border-2 border-[#0F172A] shadow-md',
              isSeenToday ? 'bg-slate-700 text-slate-200' : 'bg-[#FF6B35] text-white'
            )}
            aria-hidden="true"
          >
            <Play size={10} className="fill-current ml-0.5" />
          </span>
        </span>

        <span className="flex-1 min-w-0 flex flex-col">
          <span className="font-heading font-extrabold text-base md:text-lg text-white leading-tight truncate">
            {capsule.stopCity ? (
              <>
                {capsule.stopCity}
                {capsule.tripTitle ? (
                  <span className="font-sans font-medium text-xs text-slate-400 ml-1.5">· {capsule.tripTitle}</span>
                ) : null}
              </>
            ) : (
              capsule.tripTitle
            )}
          </span>

          {capsule.headline ? (
            <span
              className="font-sans text-xs md:text-sm text-slate-300 italic line-clamp-2 mt-1"
              data-testid="memory-capsule-headline"
            >
              “{capsule.headline}”
            </span>
          ) : null}

          {chips.length > 0 && (
            <span className="flex flex-wrap items-center gap-1 mt-1.5" data-testid="memory-capsule-chips">
              {chips.map((chip) => (
                <span
                  key={chip}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white/10 text-[11px] font-sans text-slate-200 truncate max-w-[170px]"
                >
                  {chip}
                </span>
              ))}
            </span>
          )}
        </span>
      </button>

      {/* Dual CTA bar */}
      <div className="relative z-[1] mt-3.5 pt-3 border-t border-slate-800/80 flex items-center gap-2.5">
        <button
          type="button"
          onClick={() => onOpenStory?.()}
          data-testid="memory-capsule-play-cta"
          className="min-h-[44px] flex-1 rounded-xl bg-[#FF6B35] hover:bg-[#e85a25] text-white font-heading font-bold text-xs md:text-sm px-4 inline-flex items-center justify-center gap-2 shadow-sm transition cursor-pointer"
        >
          <Play size={14} className="fill-current" />
          {isSeenToday ? t('memoryCapsule.reliveAgain') : t('memoryCapsule.reliveStory')}
        </button>
        <button
          type="button"
          onClick={() => onOpenTrip?.()}
          data-testid="memory-capsule-open-trip-cta"
          className="min-h-[44px] rounded-xl bg-white/10 hover:bg-white/15 text-slate-200 font-sans font-semibold text-xs px-3.5 inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
        >
          {t('memoryCapsule.openTrip')}
          <ArrowRight size={14} />
        </button>
      </div>
    </div>
  );
};

export default MemoryCapsuleTrigger;

