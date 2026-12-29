/** @vitest-environment jsdom */
import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import TripStoriesPlayerModal from './TripStoriesPlayerModal';

vi.mock('@shared/ui/components/ShareStoryButton', () => ({
  default: ({ data }) => (
    <div data-testid="share-story-button-stub" data-title={data?.titulo || ''} />
  ),
}));

const LocationProbe = ({ locationRef }) => {
  locationRef.current = useLocation();
  return null;
};

const renderPlayer = (slides, props = {}) => {
  const locationRef = { current: null };
  const utils = render(
    <MemoryRouter initialEntries={['/dashboard']}>
      <LocationProbe locationRef={locationRef} />
      <TripStoriesPlayerModal
        isOpen
        slides={slides}
        onClose={vi.fn()}
        tripTitle="Ruta España"
        {...props}
      />
    </MemoryRouter>
  );
  return { ...utils, locationRef };
};

const memoryCoverSlide = {
  id: 'memory-cover',
  type: 'memory-cover',
  title: 'Madrid',
  subtitle: 'Ruta España',
  image: 'https://example.com/cover.jpg',
  countryCodes: ['ES'],
  memoryBadge: { matchType: 'exact_day', yearsAgo: 2, tierLevel: 1 },
  headline: 'Tarde de tapas',
  companions: ['Ana'],
  kenBurnsEffect: true,
};

const memoryStopSlide = {
  id: 'memory-stop-s1',
  type: 'stop',
  stopNumber: 1,
  title: 'Madrid',
  subtitle: '1 may 2024',
  image: 'https://example.com/madrid.jpg',
  countryCode: 'ES',
  isMemoryStop: true,
  memoryStopId: 's1',
  note: 'Tarde de tapas',
  vibes: ['tapas', 'atardecer', 'gastronomia'],
  lugares: [
    { id: 'p1', nombre: 'Mercado', emoji: '🍽️', categoria: 'gastronomia' },
    { id: 'p2', nombre: 'Mirador', emoji: '🌅', categoria: 'mirador' },
  ],
};

const trilogySlide = {
  id: 'memory-trilogy',
  type: 'trilogy',
  title: 'Ruta España',
  image: 'https://example.com/cover.jpg',
  highlights: { topFood: 'Paella', topView: 'Sagrada', topTip: 'Atardecer' },
  icons: { topFood: '🍽️', topView: '🌅', topTip: '✨' },
};

const closingSlide = {
  id: 'memory-closing',
  type: 'closing',
  title: 'Ruta España',
  image: 'https://example.com/cover.jpg',
  countryCodes: ['ES'],
  fullTripUrl: '/trips/t1',
  isMemoryMode: true,
  xpEarned: 120,
};

afterEach(cleanup);

describe('TripStoriesPlayerModal · memory slides', () => {
  it('renders the memory-cover badge, headline, companions and flags', () => {
    renderPlayer([memoryCoverSlide]);

    expect(screen.getByTestId('trip-stories-player')).toBeInTheDocument();
    expect(screen.getByTestId('memory-cover-badge')).toHaveTextContent('stories.memory.badgeExact');
    expect(screen.getByTestId('memory-cover-headline')).toHaveTextContent('Tarde de tapas');
    expect(screen.getByText('Ana')).toBeInTheDocument();
    expect(screen.getByAltText('ES')).toBeInTheDocument();
  });

  it('adds the featured-memory badge and caps POI/vibe pills at 4 on stop slides', () => {
    renderPlayer([memoryStopSlide]);

    expect(screen.getByTestId('memory-stop-featured')).toHaveTextContent('stories.memory.featuredStop');

    const pills = screen.getByTestId('memory-stop-pills');
    expect(pills.children).toHaveLength(4);
    expect(pills).toHaveTextContent('🍽️ Mercado');
  });

  it('renders the trilogy slide only with non-empty highlights', () => {
    const { unmount } = renderPlayer([trilogySlide]);

    expect(screen.getByTestId('memory-trilogy-food')).toHaveTextContent('Paella');
    expect(screen.getByTestId('memory-trilogy-view')).toHaveTextContent('Sagrada');
    expect(screen.getByTestId('memory-trilogy-tip')).toHaveTextContent('Atardecer');

    unmount();
    renderPlayer([{ ...trilogySlide, highlights: { topFood: 'Paella', topView: null, topTip: null } }]);

    expect(screen.getByTestId('memory-trilogy-food')).toBeInTheDocument();
    expect(screen.queryByTestId('memory-trilogy-view')).toBeNull();
    expect(screen.queryByTestId('memory-trilogy-tip')).toBeNull();
  });

  it('navigates to the full trip from the elevated closing CTA', () => {
    const onClose = vi.fn();
    const { locationRef } = renderPlayer([memoryStopSlide, closingSlide], { onClose });

    fireEvent.keyDown(window, { key: 'ArrowRight' });

    const openTrip = screen.getByTestId('memory-story-open-trip');
    expect(openTrip.className).toContain('min-h-[44px]');
    fireEvent.click(openTrip);

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(locationRef.current.pathname).toBe('/trips/t1');
  });

  it('replays the memory deck from the closing slide', () => {
    renderPlayer([memoryStopSlide, closingSlide]);

    fireEvent.keyDown(window, { key: 'ArrowRight' });
    expect(screen.getByTestId('memory-story-replay')).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('memory-story-replay'));

    expect(screen.getByTestId('memory-stop-featured')).toBeInTheDocument();
    expect(screen.queryByTestId('memory-story-replay')).toBeNull();
  });

  it('keeps the legacy finale renderer untouched', () => {
    renderPlayer([{ id: 'finale', type: 'finale', title: 'Ruta España', xp: 120, images: [] }]);

    expect(screen.getByText(/stories.finaleTitle/)).toBeInTheDocument();
    expect(screen.queryByTestId('memory-story-open-trip')).toBeNull();
  });
});
