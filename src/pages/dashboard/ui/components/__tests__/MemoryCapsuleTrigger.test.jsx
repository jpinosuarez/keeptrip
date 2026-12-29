/** @vitest-environment jsdom */
import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import MemoryCapsuleTrigger from '../MemoryCapsuleTrigger';

const baseCapsule = {
  id: 't1::madrid::exact_day',
  tripId: 't1',
  stopId: 'madrid',
  matchType: 'exact_day',
  tierLevel: 1,
  yearsAgo: 2,
  tripTitle: 'Ruta España',
  stopCity: 'Madrid',
  countryCodes: ['ES', 'PT'],
  coverUrl: 'https://example.com/cover.jpg',
  headline: 'Tarde de tapas',
  highlights: { topFood: 'Paella', topView: null, topTip: null },
  pois: [],
  companions: ['Ana'],
  tripViewerUrl: '/trips/t1',
  deepLink: '/dashboard?memory=t1&stop=madrid',
};

const renderTrigger = (overrides = {}, props = {}) => render(
  <MemoryCapsuleTrigger
    capsule={{ ...baseCapsule, ...overrides }}
    isSeenToday={false}
    totalCandidates={1}
    isLoadingStoryPhotos={false}
    onOpenStory={vi.fn()}
    onShuffle={vi.fn()}
    onOpenTrip={vi.fn()}
    {...props}
  />
);

afterEach(cleanup);

describe('MemoryCapsuleTrigger', () => {
  it('renders the unseen story ring, cover and editorial title', () => {
    renderTrigger();

    expect(screen.getByTestId('memory-capsule-card')).toBeInTheDocument();
    expect(screen.getByTestId('memory-capsule-ring')).toHaveAttribute('data-ring-state', 'unseen');
    expect(screen.getByTestId('memory-capsule-cover')).toHaveAttribute('src', 'https://example.com/cover.jpg');
    expect(screen.getByText(/Madrid/)).toBeInTheDocument();
    expect(screen.getByText(/Ruta España/)).toBeInTheDocument();
  });

  it('switches the ring to the muted seen state and swaps the CTA label', () => {
    renderTrigger({}, { isSeenToday: true });

    expect(screen.getByTestId('memory-capsule-ring')).toHaveAttribute('data-ring-state', 'seen');
    expect(screen.getByTestId('memory-capsule-play-cta')).toHaveTextContent('memoryCapsule.reliveAgain');
  });

  it('uses the reliveStory label when unseen', () => {
    renderTrigger();
    expect(screen.getByTestId('memory-capsule-play-cta')).toHaveTextContent('memoryCapsule.reliveStory');
  });

  it('renders a thematic kicker with the Sparkles icon for thematic_*', () => {
    renderTrigger({ matchType: 'thematic_food', tierLevel: 3, yearsAgo: 0, stopId: null });

    const kicker = screen.getByTestId('memory-capsule-kicker');
    expect(kicker).toHaveTextContent('memoryCapsule.badges.thematic_food');
    expect(screen.getByTestId('icon-Sparkles')).toBeInTheDocument();
  });

  it('guards the headline quote when the capsule has no headline', () => {
    renderTrigger({ headline: null });
    expect(screen.queryByTestId('memory-capsule-headline')).toBeNull();
  });

  it('renders up to 3 chips from POIs and the first companion', () => {
    renderTrigger({
      pois: [
        { id: 'p1', nombre: 'Mercado', emoji: '🍽️', categoria: 'gastronomia' },
        { id: 'p2', nombre: 'Mirador', emoji: '🌅', categoria: 'mirador' },
        { id: 'p3', nombre: 'Museo', emoji: '🏛️', categoria: 'monumento' },
      ],
    });

    const chips = screen.getByTestId('memory-capsule-chips');
    expect(chips.children).toHaveLength(3);
    expect(chips).toHaveTextContent('🍽️ Mercado');
    expect(chips).toHaveTextContent('👥 Ana');
  });

  it('falls back to a highlight chip when there are no POIs', () => {
    renderTrigger({ pois: [], highlights: { topFood: 'Paella', topView: null, topTip: null } });
    expect(screen.getByTestId('memory-capsule-chips')).toHaveTextContent('🍽️ Paella');
  });

  it('renders the shuffle control only when more than one candidate exists', () => {
    const onShuffle = vi.fn();
    const onOpenStory = vi.fn();
    const { rerender } = renderTrigger({}, { totalCandidates: 1, onShuffle, onOpenStory });

    expect(screen.queryByTestId('memory-capsule-shuffle')).toBeNull();

    rerender(
      <MemoryCapsuleTrigger
        capsule={baseCapsule}
        isSeenToday={false}
        totalCandidates={3}
        onOpenStory={onOpenStory}
        onShuffle={onShuffle}
        onOpenTrip={vi.fn()}
      />
    );

    const shuffle = screen.getByTestId('memory-capsule-shuffle');
    expect(shuffle.className).toContain('min-h-[44px]');
    fireEvent.click(shuffle);

    expect(onShuffle).toHaveBeenCalledTimes(1);
    expect(onOpenStory).not.toHaveBeenCalled();
  });

  it('fires the primary ring, primary CTA and secondary CTA callbacks', () => {
    const onOpenStory = vi.fn();
    const onOpenTrip = vi.fn();
    renderTrigger({}, { onOpenStory, onOpenTrip });

    fireEvent.click(screen.getByTestId('memory-capsule-ring-trigger'));
    fireEvent.click(screen.getByTestId('memory-capsule-play-cta'));
    expect(onOpenStory).toHaveBeenCalledTimes(2);

    const openTrip = screen.getByTestId('memory-capsule-open-trip-cta');
    expect(openTrip.className).toContain('min-h-[44px]');
    fireEvent.click(openTrip);
    expect(onOpenTrip).toHaveBeenCalledTimes(1);
  });

  it('renders country flags for the code list', () => {
    renderTrigger();
    expect(screen.getByAltText('ES')).toBeInTheDocument();
    expect(screen.getByAltText('PT')).toBeInTheDocument();
  });

  it('renders nothing when the capsule is null (zero-slop)', () => {
    const { container } = renderTrigger({}, { capsule: null });
    expect(container.firstChild).toBeNull();
  });
});
