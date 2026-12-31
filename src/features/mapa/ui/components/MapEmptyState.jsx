import React from 'react';
import { motion as Motion } from 'framer-motion';
import { Plus, Globe } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useUI } from '@app/providers/UIContext';
import EmptyState from '@shared/ui/components/EmptyState';

/**
 * MapEmptyState — cinematic empty state for explorers with 0 trips and no
 * wishlist.
 *
 * The spinning globe is the hero; this card is a "supporting whisper". It now
 * composes the shared <EmptyState /> (fluid `min(100%, 420px)` width, no
 * `backdrop-filter` blur — GPU budget, `.clinerules` §5) while preserving the
 * same i18n keys and the `openBuscador` CTA (disabled in read-only mode).
 */
const MapEmptyState = () => {
  const { t } = useTranslation('dashboard');
  const { openBuscador, isReadOnlyMode } = useUI();

  return (
    <div style={{
      position: 'absolute',
      inset: 0,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      pointerEvents: 'none',
      zIndex: 10,
      padding: '24px',
    }}>
      <Motion.div
        initial={{ opacity: 0, scale: 0.92, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 100, damping: 20, delay: 0.6 }}
        style={{ pointerEvents: 'auto', width: '100%', display: 'flex', justifyContent: 'center' }}
      >
        <EmptyState
          testId="map-empty-state"
          icon={Globe}
          iconTone="accent"
          title={t('map.emptyState.title', 'Your world awaits')}
          description={t(
            'map.emptyState.subtitle',
            'Every explorer starts here. Drop your first pin and watch your story unfold.'
          )}
          ctaLabel={t('map.emptyState.cta', 'Log First Adventure')}
          ctaIcon={Plus}
          onCtaClick={openBuscador}
          ctaDisabled={Boolean(isReadOnlyMode)}
        />
      </Motion.div>
    </div>
  );
};

export default React.memo(MapEmptyState);
