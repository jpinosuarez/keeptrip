import React from 'react';
import { Globe, Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useUI } from '@app/providers/UIContext';
import EmptyState from '@shared/ui/components/EmptyState';

/**
 * GhostEmptyState — first-run archive empty state. Composes the canonical
 * <EmptyState /> inside a centered full-width wrapper. Because it renders as
 * <GhostEmptyState /> (no props) in some callers, it accepts an optional
 * onCreateTrip and falls back to opening the global search palette.
 */
export default function GhostEmptyState({ onCreateTrip }) {
  const { t } = useTranslation('dashboard');
  const { openBuscador } = useUI();
  const handleCreate = onCreateTrip || openBuscador;

  return (
    <div className="w-full py-8 px-4 flex justify-center" data-testid="ghost-empty-state">
      <EmptyState
        icon={Globe}
        iconTone="accent"
        title={t('welcome.emptyStateTitle', 'El Comienzo de tu Legado')}
        description={t('welcome.recentPlaceholder', 'Tus aventuras recientes aparecerán aquí')}
        ctaLabel={t('welcome.createTrip', 'Crear viaje')}
        ctaIcon={Plus}
        onCtaClick={handleCreate}
      />
    </div>
  );
}
