import React from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router-dom';
import { Compass, Sparkles, Heart, Home } from 'lucide-react';
import { motion as Motion } from 'framer-motion';
import { useAuth } from '@app/providers/AuthContext';
import { CountryFlag } from '@shared/ui/components/CountryFlag';
import { getLocalizedCountryName } from '@shared/lib/utils/countryI18n';
import MemoryCapsuleTrigger from './MemoryCapsuleTrigger';

const WelcomeBento = ({
  name,
  isNewTraveler,
  onNewTrip,
  memoryEnabled = false,
  memory = null,
  onOpenMemoryTrip = null,
}) => {
  const { t, i18n } = useTranslation('dashboard');
  const [, setSearchParams] = useSearchParams();
  const { userProfile } = useAuth() || {};

  const birthCountry = userProfile?.birthCountry;
  const residenceCountry = userProfile?.residenceCountry;
  const baseCity = userProfile?.baseCity;
  const hasCompletedOnboarding = userProfile?.hasCompletedOnboarding;

  const birthName = birthCountry ? getLocalizedCountryName(birthCountry, i18n.language) : '';
  const residenceName = residenceCountry ? getLocalizedCountryName(residenceCountry, i18n.language) : '';

  const handleOpenOnboarding = () => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set('onboarding', 'true');
      return next;
    });
  };

  return (
    <div className="relative w-full h-full flex flex-col justify-between gap-2 md:gap-3 p-4 md:p-5">
      <div className="absolute inset-0 pointer-events-none opacity-50 overflow-hidden" aria-hidden="true">
        <span className="absolute w-[140px] h-[140px] -right-11 -top-14 rounded-full bg-[radial-gradient(circle,rgba(255,107,53,0.16)_0%,rgba(255,107,53,0)_72%)]" />
        <span className="absolute w-[120px] h-[120px] -left-10 -bottom-[60px] rounded-full bg-[radial-gradient(circle,rgba(69,176,168,0.14)_0%,rgba(69,176,168,0)_74%)]" />
      </div>
      <div className="relative z-[1] flex flex-col gap-2">
        <div className="flex flex-col gap-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h1 className="m-0 text-[clamp(1.25rem,2.2vw,1.6rem)] font-black text-charcoalBlue leading-[1.18] tracking-tight font-heading">
              {t('greeting', { name })}
            </h1>

            {/* Geographic Identity Pills */}
            {(birthCountry || residenceCountry) && (
              <div className="flex flex-wrap items-center gap-1.5">
                {birthCountry === residenceCountry ? (
                  <span
                    style={{ backgroundColor: '#45B0A8', borderColor: '#2C3E50' }}
                    className="inline-flex items-center gap-1.5 min-h-[44px] px-3 py-1 rounded-full text-xs font-bold font-heading text-white border-2 shadow-xs"
                    data-testid="welcome-identity-roots-and-base"
                  >
                    <Heart size={12} className="fill-current text-white" />
                    <Home size={12} className="text-white" />
                    <CountryFlag code={birthCountry} size="xs" />
                    <span>
                      {t('onboarding.originAndResidenceLabel', 'Origen y residencia')}: {birthName}
                      {baseCity?.name ? ` (${baseCity.name})` : ''}
                    </span>
                  </span>
                ) : (
                  <>
                    {birthCountry && (
                      <span
                        style={{ backgroundColor: '#2C3E50' }}
                        className="inline-flex items-center gap-1.5 min-h-[44px] px-3 py-1 rounded-full text-xs font-bold font-heading text-white shadow-xs"
                        data-testid="welcome-identity-roots"
                      >
                        <Heart size={12} className="fill-current text-white" />
                        <CountryFlag code={birthCountry} size="xs" />
                        <span>
                          {t('onboarding.originLabel', 'Origen')}: {birthName}
                          {userProfile?.birthCity?.name ? ` (${userProfile.birthCity.name})` : ''}
                        </span>
                      </span>
                    )}
                    {residenceCountry && (
                      <span
                        style={{ backgroundColor: '#45B0A8' }}
                        className="inline-flex items-center gap-1.5 min-h-[44px] px-3 py-1 rounded-full text-xs font-bold font-heading text-white shadow-xs"
                        data-testid="welcome-identity-base"
                      >
                        <Home size={12} className="text-white" />
                        <CountryFlag code={residenceCountry} size="xs" />
                        <span>
                          {t('onboarding.livingInLabel', 'Vives en')}: {residenceName}
                          {baseCity?.name ? ` (${baseCity.name})` : ''}
                        </span>
                      </span>
                    )}
                  </>
                )}
              </div>
            )}

            {/* Interactive Boost Pill if onboarding is not completed */}
            {!hasCompletedOnboarding && (
              <button
                type="button"
                onClick={handleOpenOnboarding}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-[#FF6B35]/10 border border-[#FF6B35]/30 text-[#FF6B35] text-xs font-black hover:bg-[#FF6B35]/20 transition-all cursor-pointer font-heading min-h-[44px] text-left"
              >
                <Sparkles size={13} className="animate-pulse" />
                <span>{t('onboarding.setupRootsCta', 'Configurar mi origen y residencia (+50 XP)')}</span>
              </button>
            )}

            {/* Compact "Registrar viaje" action — always reachable for returning travelers */}
            {!isNewTraveler && memoryEnabled && memory?.capsule && (
              <button
                type="button"
                onClick={onNewTrip}
                data-testid="welcome-add-trip-compact"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-atomicTangerine/10 border border-atomicTangerine/30 text-atomicTangerine text-xs font-black hover:bg-atomicTangerine/20 transition-all cursor-pointer font-heading min-h-[44px] whitespace-nowrap"
              >
                <Compass size={13} />
                <span>{t('memoryCapsule.newTripCompact', 'Registrar viaje')}</span>
              </button>
            )}
          </div>
          {isNewTraveler ? (
            /* ── Aspirational Empty State: Premium editorial magazine feel ── */
            <Motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1, duration: 0.5 }}
              className="flex flex-col items-start gap-2.5 mt-0.5"
            >
              <p className="m-0 text-[clamp(0.95rem,1.5vw,1.08rem)] font-semibold text-text-secondary leading-normal tracking-tight italic max-w-[380px] font-body">
                {t('welcome.aspirationalMessage')}
              </p>
              <Motion.button
                type="button"
                onClick={onNewTrip}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-br from-atomicTangerine to-orange-400 text-white border-none rounded-full text-[0.82rem] font-extrabold cursor-pointer shadow-[0_6px_20px_theme(colors.atomicTangerine/0.35)] min-h-[44px] w-fit tracking-wide font-heading"
                whileHover={{ scale: 1.03, y: -1 }}
                whileTap={{ scale: 0.97 }}
              >
                <Compass size={16} />
                {t('welcome.aspirationalCtaLabel')}
              </Motion.button>
            </Motion.div>
          ) : memoryEnabled && memory?.capsule ? (
            /* ── Returning Traveler with a Memory Capsule: Story Ring card ── */
            <MemoryCapsuleTrigger
              capsule={memory.capsule}
              isSeenToday={memory.isSeenToday}
              totalCandidates={memory.totalCandidates}
              isLoadingStoryPhotos={memory.isLoadingStoryPhotos}
              onOpenStory={memory.openMemoryStory}
              onShuffle={memory.shuffleMemory}
              onOpenTrip={() => onOpenMemoryTrip?.(memory.capsule.tripViewerUrl)}
              className="mt-1"
            />
          ) : (
            /* ── Returning Traveler: Clean subtitle, no gamification clutter ── */
            <p className="m-0 mt-0 text-[clamp(0.88rem,0.98vw,0.95rem)] font-medium text-text-secondary leading-relaxed font-body">{t('welcomeSubtitle')}</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default WelcomeBento;