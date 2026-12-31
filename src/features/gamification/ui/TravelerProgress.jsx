import React from 'react';
import { Globe2, Compass, Trophy } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { formatLocalizedNumber } from '@shared/lib/utils';
import { cn } from '@shared/lib/utils/cn';
import { resolveXpRank } from '../model/travelerRank';

export default function TravelerProgress({
  displayName,
  photoURL,
  countriesCount = 0,
  tripsCount = 0,
  unlockedBadgesCount = 0,
  totalBadgesCount = 0,
  totalXP = 0,
  xpBreakdown = null,
  className,
}) {
  const { t, i18n } = useTranslation('hub');
  const lang = i18n.language || 'es';
  const effectiveXP = xpBreakdown?.totalXP ?? totalXP ?? (countriesCount * 500 + tripsCount * 100);
  const { current, next, progressPct, remainingXP } = resolveXpRank(effectiveXP);

  return (
    <section
      className={cn(
        'w-full rounded-3xl bg-white border border-slate-200/90 shadow-[0_4px_20px_rgba(0,0,0,0.04)] p-4 sm:p-5 flex flex-col gap-3.5',
        className
      )}
      data-testid="traveler-progress-card"
    >
      {/* Top Row: Identity on Left, Uniform KPI Pills on Right */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Identity */}
        <div className="flex items-center gap-3 min-w-0">
          {photoURL ? (
            <img
              src={photoURL}
              alt={displayName || t('defaultTravelerName', 'Explorador Keeptrip')}
              className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl object-cover border-2 border-[#FF6B35]/30 shrink-0"
            />
          ) : (
            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-slate-900 text-white flex items-center justify-center font-heading font-extrabold text-base sm:text-lg shrink-0">
              {String(displayName || 'E').charAt(0).toUpperCase()}
            </div>
          )}

          <div className="min-w-0">
            <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#FF6B35]/10 text-[#FF6B35] font-mono text-[11px] font-bold">
              <span>{current.icon}</span>
              <span>
                {t('levelLabel', 'Nivel')} {current.level} · {t(current.titleKey, current.defaultTitle)}
              </span>
            </div>
            <h2 className="font-heading font-extrabold text-base sm:text-lg text-slate-900 tracking-tight truncate">
              {displayName || t('defaultTravelerName', 'Explorador Keeptrip')}
            </h2>
          </div>
        </div>

        {/* 3 Compact KPI Pills */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="px-2.5 sm:px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center gap-1.5">
            <Globe2 className="text-[#FF6B35] shrink-0" size={14} />
            <span className="font-mono text-xs font-extrabold text-slate-900">{countriesCount}</span>
            <span className="text-[10px] uppercase font-bold text-slate-400 hidden sm:inline">
              {t('stats.countries', 'Países')}
            </span>
          </div>

          <div className="px-2.5 sm:px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center gap-1.5">
            <Compass className="text-[#45B0A8] shrink-0" size={14} />
            <span className="font-mono text-xs font-extrabold text-slate-900">{tripsCount}</span>
            <span className="text-[10px] uppercase font-bold text-slate-400 hidden sm:inline">
              {t('stats.trips', 'Viajes')}
            </span>
          </div>

          <div className="px-2.5 sm:px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center gap-1.5">
            <Trophy className="text-amber-500 shrink-0" size={14} />
            <span className="font-mono text-xs font-extrabold text-slate-900">
              {totalBadgesCount > 0 ? `${unlockedBadgesCount}/${totalBadgesCount}` : unlockedBadgesCount}
            </span>
            <span className="text-[10px] uppercase font-bold text-slate-400 hidden sm:inline">
              {t('tabs.badgesShort', 'Insignias')}
            </span>
          </div>
        </div>
      </div>

      {/* Bottom Row: Full-Width Progress Bar with Humanized Copy */}
      <div className="w-full space-y-1.5 pt-1 border-t border-slate-100">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="font-sans font-semibold text-slate-600 truncate">
            {next
              ? t('nextRankHumanCopy', {
                  remaining: formatLocalizedNumber(remainingXP, lang),
                  nextTitle: t(next.titleKey, next.defaultTitle),
                  nextLevel: next.level,
                  defaultValue: `A ${formatLocalizedNumber(remainingXP, lang)} XP de alcanzar ${t(next.titleKey, next.defaultTitle)} (Nivel ${next.level})`,
                })
              : t('maxLevelReached', '¡Has alcanzado el rango máximo de Leyenda del Camino!')}
          </span>
          <span className="font-mono font-bold text-slate-700 shrink-0" data-testid="traveler-total-xp">
            {formatLocalizedNumber(effectiveXP, lang)} XP ({progressPct}%)
          </span>
        </div>
        <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
          <div
            style={{ width: `${progressPct}%` }}
            className="h-full rounded-full bg-gradient-to-r from-[#FF6B35] to-amber-500 transition-all duration-500"
          />
        </div>
      </div>
    </section>
  );
}
