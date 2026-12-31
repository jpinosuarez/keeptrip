import React, { useEffect, useSyncExternalStore } from 'react';
import { motion as Motion, AnimatePresence } from 'framer-motion';
import { X, Trophy } from 'lucide-react';
import { COLORS, SHADOWS, RADIUS, FONTS, Z_INDEX } from '@shared/config';
import { TIER_COLORS } from '../../model/achievementDefinitions';
import { useTranslation } from 'react-i18next';
import CountryEmblem3D from './CountryEmblem3D';
import { getLocalizedCountryName } from '@shared/lib/utils/countryI18n';

/**
 * Resolve a badge's localized title from `hub.json`, falling back to a
 * humanized id when the translation is unavailable. Uses `i18n.exists` (rather
 * than `t(key, { defaultValue })`) so environments whose i18n mock ignores
 * `defaultValue` still render the humanized fallback.
 */
const localizeBadgeTitle = (t, i18n, id) => {
  const key = `hub:achievements.${id}`;
  const humanized = id.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  return i18n?.exists?.(key) ? t(key) : humanized;
};

let confettiLoader;

// Dependency-free `prefers-reduced-motion` detection (works in SSR and in test
// environments where `matchMedia` is unavailable, and keeps the confetti loop
// opt-out regardless of the framer-motion mock surface).
const reduceMotionQuery = () => {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return null;
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)');
  } catch {
    return null;
  }
};

const subscribeReducedMotion = (callback) => {
  const query = reduceMotionQuery();
  if (!query?.addEventListener) return () => {};
  query.addEventListener('change', callback);
  return () => query.removeEventListener('change', callback);
};

const getReducedMotionSnapshot = () => Boolean(reduceMotionQuery()?.matches);

const getReducedMotionServerSnapshot = () => false;

const usePrefersReducedMotion = () =>
  useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot,
  );

const getConfetti = async () => {
  confettiLoader ||= import('canvas-confetti').then((mod) => mod.default);
  return confettiLoader;
};

/**
 * Fires a bounded confetti burst (2.5 s). `shouldCancel` lets the owning effect
 * stop the rAF loop on unmount / queue advance, so loops never stack across
 * queued items or re-renders.
 */
const fireConfetti = async (color, shouldCancel) => {
  if (typeof window === 'undefined') return;
  if (shouldCancel?.()) return;
  const confetti = await getConfetti();
  if (shouldCancel?.()) return;
  const end = Date.now() + 2500;
  const colors = [color || COLORS.atomicTangerine, '#FFD700', '#FF6B35', '#10B981'];

  confetti({ particleCount: 80, spread: 100, origin: { y: 0.6 }, colors });

  const frame = () => {
    if (shouldCancel?.()) return;
    confetti({ particleCount: 3, angle: 60, spread: 55, origin: { x: 0, y: 0.7 }, colors });
    confetti({ particleCount: 3, angle: 120, spread: 55, origin: { x: 1, y: 0.7 }, colors });
    if (Date.now() < end && !shouldCancel?.()) requestAnimationFrame(frame);
  };
  frame();
};

const LevelUpCard = ({ level, t }) => (
  <div style={cardStyles.content}>
    <div style={{ fontSize: '4rem', marginBottom: '12px', lineHeight: 1 }}>{level.icon}</div>
    <h2 style={cardStyles.title}>{t('hub:levelup.title')}</h2>
    <p style={{ ...cardStyles.highlight, color: level.color }}>{level.label}</p>
    <p style={cardStyles.body}>{t('hub:levelup.message')}</p>
  </div>
);

const AchievementUnlockCard = ({ achievement, t, i18n }) => {
  const tierColor = TIER_COLORS[achievement.tier] || COLORS.atomicTangerine;
  return (
    <div style={cardStyles.content}>
      <Motion.div
        animate={{ rotate: [0, -10, 10, -5, 5, 0] }}
        transition={{ duration: 0.6, delay: 0.3 }}
        style={{ fontSize: '3.5rem', marginBottom: '12px', lineHeight: 1 }}
      >
        {achievement.icon}
      </Motion.div>
      <h2 style={cardStyles.title}>{t('hub:achievements.unlocked')}</h2>
      <p style={{ ...cardStyles.highlight, color: tierColor }}>
        {localizeBadgeTitle(t, i18n, achievement.id)}
      </p>
      <div
        style={{
          ...cardStyles.tierBadge,
          background: `${tierColor}18`,
          border: `1px solid ${tierColor}40`,
          color: tierColor,
        }}
      >
        {achievement.tier.charAt(0).toUpperCase() + achievement.tier.slice(1)}
      </div>
    </div>
  );
};

const CountryDiscoverCard = ({ item, t, i18n }) => {
  const countryCode =
    item?.countryCode || item?.data?.countryCode || item?.country || item?.data?.country || 'AR';
  const localizedName =
    getLocalizedCountryName(countryCode, i18n?.language) || item?.title || countryCode;
  const discoveryCode = item?.discoveryCode || item?.data?.discoveryCode || '#01';

  return (
    <div style={cardStyles.content} data-testid="celebration-country-emblem">
      <div
        style={{
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: '16px',
        }}
      >
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            width: '220px',
            height: '220px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(255,107,53,0.35) 0%, transparent 70%)',
          }}
        />
        <CountryEmblem3D
          countryCode={countryCode}
          tier={item?.tier || 'explorador'}
          status="visited"
          variant="detail"
          interactive={false}
        />
      </div>
      <h2 style={cardStyles.title}>{t('hub:celebrations.country.title', '¡Nuevo país descubierto!')}</h2>
      <p style={{ ...cardStyles.highlight, color: COLORS.atomicTangerine }}>{localizedName}</p>
      <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', margin: '0 0 16px 0' }}>
        <span style={cardStyles.tierBadge} data-testid="celebration-discovery-code">
          {discoveryCode}
        </span>
        <span style={cardStyles.tierBadge} data-testid="celebration-country-xp">
          {t('hub:celebrations.country.xp', '+500 XP')}
        </span>
      </div>
    </div>
  );
};

const SummaryCard = ({ celebrations, t, i18n }) => (
  <div style={cardStyles.summaryList} data-testid="celebration-summary-list">
    <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '8px' }}>
      <Trophy size={28} strokeWidth={2} color={COLORS.atomicTangerine} />
    </div>
    {celebrations.map((c, i) => {
      const isLevel = c.type === 'level-up';
      const color = isLevel ? c.data.color : TIER_COLORS[c.data.tier] || COLORS.atomicTangerine;
      const icon = c.data.icon;
      const label = isLevel
        ? t('hub:celebration.levelPrefix', { label: c.data.label })
        : localizeBadgeTitle(t, i18n, c.data.id);
      return (
        <div
          key={`${c.type}-${c.data?.id ?? i}`}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '8px 12px',
            borderRadius: RADIUS.md,
            background: `${color}10`,
            border: `1px solid ${color}30`,
          }}
        >
          <span style={{ fontSize: '1.3rem', flexShrink: 0 }}>{icon}</span>
          <span
            style={{
              minWidth: 0,
              flex: 1,
              overflowWrap: 'anywhere',
              fontWeight: '700',
              color: COLORS.charcoalBlue,
              fontSize: '0.9rem',
              fontFamily: FONTS.heading,
            }}
          >
            {label}
          </span>
          <span
            style={{
              flexShrink: 0,
              fontSize: '0.7rem',
              fontWeight: '700',
              color,
              textTransform: 'uppercase',
            }}
          >
            {isLevel ? t('hub:celebration.level') : c.data.tier}
          </span>
        </div>
      );
    })}
  </div>
);

/**
 * CelebrationQueue — one celebration at a time, or a scrollable summary when 3+
 * are queued (Etapa A.3b layout contract):
 *   - bounded card (`maxHeight: min(90dvh, 720px)`) with an internal
 *     `overflow-y: auto` scroll body, so the first and the last items are
 *     always reachable on any viewport (360px-414px included);
 *   - always-visible sticky header close button (>= 44x44px) and sticky footer
 *     CTA rendered OUTSIDE the scroll area;
 *   - `role="dialog"` / `aria-modal` / `aria-label`, Escape + backdrop dismiss;
 *   - `prefers-reduced-motion`-aware confetti with cancellable rAF loops;
 *   - safe-area-inset aware overlay padding (iOS notch / home indicator).
 */
const CelebrationQueue = ({ celebrations, onDismiss, onDismissAll }) => {
  const { t, i18n } = useTranslation('hub');
  const reduceMotion = usePrefersReducedMotion();
  const current = celebrations[0];
  const isLast = celebrations.length === 1;
  const showSummary = celebrations.length >= 3;
  const handleClose = showSummary ? onDismissAll : onDismiss;

  const activeCountryCode =
    current?.countryCode ||
    current?.data?.countryCode ||
    current?.country ||
    current?.data?.country ||
    null;
  const isCountryDiscovery =
    current?.type === 'country' ||
    current?.type === 'country_unlocked' ||
    Boolean(activeCountryCode);

  // Escape closes the modal (summary -> dismiss all, single -> dismiss one).
  useEffect(() => {
    if (!current) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        if (showSummary) onDismissAll();
        else onDismiss();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [current, showSummary, onDismiss, onDismissAll]);

  // Confetti per queue item; cancelled on unmount / advance, skipped for
  // prefers-reduced-motion.
  useEffect(() => {
    if (!current) return undefined;
    if (reduceMotion) return undefined;
    let disposed = false;
    const color =
      current.type === 'level-up'
        ? current.data.color
        : TIER_COLORS[current.data?.tier];
    void fireConfetti(color, () => disposed);
    return () => {
      disposed = true;
    };
  }, [current, reduceMotion]);

  if (!current) return null;

  const renderCard = () => {
    if (showSummary) return <SummaryCard celebrations={celebrations} t={t} i18n={i18n} />;
    if (isCountryDiscovery) return <CountryDiscoverCard item={current} t={t} i18n={i18n} />;
    if (current.type === 'level-up') return <LevelUpCard level={current.data} t={t} />;
    return <AchievementUnlockCard achievement={current.data} t={t} i18n={i18n} />;
  };

  const ctaLabel = showSummary
    ? t('hub:celebration.amazing')
    : isLast
      ? t('hub:celebration.great')
      : t('hub:celebration.next');

  return (
    <AnimatePresence>
      <Motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        role="dialog"
        aria-modal="true"
        aria-label={t('hub:celebration.dialogLabel')}
        data-testid="celebration-overlay"
        onClick={handleClose}
        style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(15, 23, 42, 0.6)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding:
            'max(16px, env(safe-area-inset-top)) max(16px, env(safe-area-inset-right)) max(16px, env(safe-area-inset-bottom)) max(16px, env(safe-area-inset-left))',
          zIndex: Z_INDEX.celebration,
        }}
      >
        <Motion.div
          initial={{ scale: 0.5, opacity: 0, y: 30 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.8, opacity: 0 }}
          transition={{ type: 'spring', damping: 15, stiffness: 200 }}
          onClick={(e) => e.stopPropagation()}
          data-testid="celebration-dialog-card"
          style={cardStyles.card}
        >
          <div style={cardStyles.header}>
            <span style={cardStyles.headerTitle}>
              {showSummary ? t('hub:achievements.summaryTitle') : ''}
            </span>
            <button
              type="button"
              autoFocus
              onClick={handleClose}
              aria-label={t('hub:celebration.close')}
              data-testid="celebration-close"
              style={cardStyles.closeBtn}
            >
              <X size={20} strokeWidth={2} />
            </button>
          </div>
          <div style={cardStyles.scroll} data-testid="celebration-scroll">
            {renderCard()}
          </div>
          <div style={cardStyles.footer}>
            <button
              type="button"
              onClick={handleClose}
              style={cardStyles.btn}
              data-testid="celebration-cta"
            >
              {ctaLabel}
            </button>
          </div>
        </Motion.div>
      </Motion.div>
    </AnimatePresence>
  );
};

const cardStyles = {
  card: {
    background: COLORS.surface,
    borderRadius: RADIUS.xl,
    maxWidth: '400px',
    width: 'min(100%, 400px)',
    maxHeight: 'min(90dvh, 720px)',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
    boxShadow: SHADOWS.float,
    border: `1px solid ${COLORS.border}`,
    position: 'relative',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '8px',
    padding: '12px 12px 4px 24px',
    flexShrink: 0,
  },
  headerTitle: {
    minWidth: 0,
    overflowWrap: 'anywhere',
    fontFamily: FONTS.heading,
    fontWeight: '900',
    fontSize: '1.25rem',
    color: COLORS.charcoalBlue,
  },
  closeBtn: {
    minWidth: '44px',
    minHeight: '44px',
    borderRadius: RADIUS.full,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'transparent',
    border: 'none',
    color: COLORS.textSecondary,
    cursor: 'pointer',
    flexShrink: 0,
  },
  scroll: {
    flex: 1,
    minHeight: 0,
    overflowY: 'auto',
    overflowX: 'hidden',
    overscrollBehavior: 'contain',
    WebkitOverflowScrolling: 'touch',
    padding: '8px 24px',
  },
  footer: {
    flexShrink: 0,
    display: 'flex',
    justifyContent: 'center',
    padding: '12px 24px 24px',
  },
  content: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
    paddingTop: '16px',
  },
  summaryList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    width: '100%',
    margin: '8px 0 4px 0',
  },
  title: {
    fontFamily: FONTS.heading,
    fontWeight: '900',
    fontSize: '1.5rem',
    color: COLORS.charcoalBlue,
    margin: '0 0 8px 0',
  },
  highlight: {
    fontFamily: FONTS.heading,
    fontWeight: '700',
    fontSize: '1.15rem',
    margin: '0 0 16px 0',
  },
  body: {
    fontFamily: FONTS.body,
    fontSize: '0.9rem',
    color: COLORS.textSecondary,
    margin: '0 0 24px 0',
    lineHeight: 1.5,
  },
  btn: {
    border: 'none',
    borderRadius: RADIUS.md,
    padding: '12px 24px',
    minHeight: '44px',
    minWidth: 'min(100%, 240px)',
    color: 'white',
    fontWeight: '800',
    fontSize: '0.9rem',
    fontFamily: FONTS.heading,
    cursor: 'pointer',
    background: COLORS.atomicTangerine,
    boxShadow: SHADOWS.glow,
  },
  tierBadge: {
    display: 'inline-block',
    padding: '4px 12px',
    borderRadius: RADIUS.full,
    fontSize: '0.75rem',
    fontWeight: '800',
    fontFamily: FONTS.heading,
    marginBottom: '20px',
  },
};

export default CelebrationQueue;
