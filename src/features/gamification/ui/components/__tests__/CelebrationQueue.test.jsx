/** @vitest-environment jsdom */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { render, screen, fireEvent, cleanup, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

const confettiMock = vi.fn();

vi.mock('canvas-confetti', () => ({ default: confettiMock }));

import CelebrationQueue from '../CelebrationQueue';

// jsdom's CSSOM silently drops `min()`/`dvh` values, so the bounded-height
// contract is asserted from the component source (deterministic, no flake)
// while every jsdom-observable layout property is asserted from the DOM.
const queueSource = readFileSync(
  path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'CelebrationQueue.jsx'),
  'utf8',
);

const originalMatchMedia = window.matchMedia;

const createMatchMedia = (matches) => (query) => ({
  matches,
  media: query,
  onchange: null,
  addEventListener: () => {},
  removeEventListener: () => {},
  addListener: () => {},
  removeListener: () => {},
  dispatchEvent: () => false,
});

const flushAsync = async () => {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
};

const buildAchievements = (count) =>
  Array.from({ length: count }, (_, index) => ({
    type: 'achievement',
    data: { id: `badge_${index}`, tier: 'bronze', icon: '🎒' },
  }));

const levelUpCelebration = {
  type: 'level-up',
  data: { id: 'explorer', label: 'Explorador', color: '#34D399', icon: '🧭' },
};

// 12 badges + 1 level-up = 13 queued items (>= 3 -> summary mode).
const summaryQueue = [...buildAchievements(12), levelUpCelebration];
const singleQueue = buildAchievements(1);

beforeEach(() => {
  vi.clearAllMocks();
  window.matchMedia = createMatchMedia(false);
});

afterEach(() => {
  cleanup();
  window.matchMedia = originalMatchMedia;
});

describe('CelebrationQueue — bounded scroll with 12 badges + level-up (A.3b)', () => {
  it('renders a viewport-bounded card with an internal scroll body holding the full summary', () => {
    render(<CelebrationQueue celebrations={summaryQueue} onDismiss={vi.fn()} onDismissAll={vi.fn()} />);

    const card = screen.getByTestId('celebration-dialog-card');
    const cardStyle = card.getAttribute('style') || '';
    expect(cardStyle).toContain('display: flex');
    expect(cardStyle).toContain('flex-direction: column');
    expect(cardStyle).toContain('overflow: hidden');
    expect(cardStyle).toContain('max-width: 400px');
    expect(queueSource).toContain("maxHeight: 'min(90dvh, 720px)'");
    expect(queueSource).toContain("width: 'min(100%, 400px)'");

    const scroll = screen.getByTestId('celebration-scroll');
    expect(scroll.style.overflowY).toBe('auto');
    expect(scroll.style.overflowX).toBe('hidden');
    expect(scroll.style.minHeight).toBe('0px');

    const summary = screen.getByTestId('celebration-summary-list');
    expect(scroll.contains(summary)).toBe(true);
    // Trophy header row + 12 badges + 1 level-up.
    expect(summary.children.length).toBe(14);
    expect(screen.getByTestId('icon-Trophy')).toBeDefined();

    // First and last items live inside the scrollable region (reachable).
    expect(scroll.contains(screen.getByText('Badge 0'))).toBe(true);
    expect(scroll.contains(screen.getByText('Badge 11'))).toBe(true);
  });

  it('keeps the close button and the CTA outside the scroll body with >=44px targets', () => {
    render(<CelebrationQueue celebrations={summaryQueue} onDismiss={vi.fn()} onDismissAll={vi.fn()} />);

    const scroll = screen.getByTestId('celebration-scroll');
    const close = screen.getByTestId('celebration-close');
    const cta = screen.getByTestId('celebration-cta');

    expect(scroll.contains(close)).toBe(false);
    expect(scroll.contains(cta)).toBe(false);
    expect(close.style.minWidth).toBe('44px');
    expect(close.style.minHeight).toBe('44px');
    expect(close.getAttribute('aria-label')).toBe('hub:celebration.close');
    expect(cta.style.minHeight).toBe('44px');
    expect(queueSource).toContain("minWidth: 'min(100%, 240px)'");
  });

  it('exposes dialog accessibility semantics', () => {
    render(<CelebrationQueue celebrations={singleQueue} onDismiss={vi.fn()} onDismissAll={vi.fn()} />);

    const dialog = screen.getByRole('dialog');
    expect(dialog.getAttribute('aria-modal')).toBe('true');
    expect(dialog.getAttribute('aria-label')).toBe('hub:celebration.dialogLabel');
  });

  it('dismisses everything on Escape in summary mode and a single item otherwise', () => {
    const onDismiss = vi.fn();
    const onDismissAll = vi.fn();

    render(<CelebrationQueue celebrations={summaryQueue} onDismiss={onDismiss} onDismissAll={onDismissAll} />);
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onDismissAll).toHaveBeenCalledTimes(1);
    expect(onDismiss).not.toHaveBeenCalled();

    cleanup();
    render(<CelebrationQueue celebrations={singleQueue} onDismiss={onDismiss} onDismissAll={onDismissAll} />);
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onDismiss).toHaveBeenCalledTimes(1);
    expect(onDismissAll).toHaveBeenCalledTimes(1);
  });

  it('dismisses on the close button and the backdrop but never on card clicks', () => {
    const onDismiss = vi.fn();
    render(<CelebrationQueue celebrations={singleQueue} onDismiss={onDismiss} onDismissAll={vi.fn()} />);

    fireEvent.click(screen.getByTestId('celebration-dialog-card'));
    expect(onDismiss).not.toHaveBeenCalled();

    fireEvent.click(screen.getByTestId('celebration-overlay'));
    expect(onDismiss).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByTestId('celebration-close'));
    expect(onDismiss).toHaveBeenCalledTimes(2);
  });

  it('skips confetti when prefers-reduced-motion matches', async () => {
    window.matchMedia = createMatchMedia(true);
    render(<CelebrationQueue celebrations={singleQueue} onDismiss={vi.fn()} onDismissAll={vi.fn()} />);
    await flushAsync();
    expect(confettiMock).not.toHaveBeenCalled();
  });

  it('fires confetti when motion is allowed', async () => {
    render(<CelebrationQueue celebrations={singleQueue} onDismiss={vi.fn()} onDismissAll={vi.fn()} />);
    await flushAsync();
    expect(confettiMock).toHaveBeenCalled();
  });

  it('renders without throwing when window.matchMedia is unavailable', async () => {
    window.matchMedia = undefined;
    render(<CelebrationQueue celebrations={singleQueue} onDismiss={vi.fn()} onDismissAll={vi.fn()} />);
    await flushAsync();
    expect(screen.getByRole('dialog')).toBeDefined();
  });

  it('preserves the country discovery contract (3D emblem, code and XP badge)', () => {
    render(
      <CelebrationQueue
        celebrations={[{ type: 'country', data: { countryCode: 'AR', discoveryCode: '#01' } }]}
        onDismiss={vi.fn()}
        onDismissAll={vi.fn()}
      />,
    );
    expect(screen.getByTestId('celebration-country-emblem')).toBeDefined();
    expect(screen.getByTestId('celebration-discovery-code')).toBeDefined();
    expect(screen.getByTestId('celebration-country-xp')).toBeDefined();
    expect(screen.getByTestId('country-emblem-3d-AR')).toBeDefined();
  });

  it('keeps summary rows horizontally safe at 360px (flexible label, rigid icon and tier)', () => {
    render(<CelebrationQueue celebrations={summaryQueue} onDismiss={vi.fn()} onDismissAll={vi.fn()} />);

    const label = screen.getByText('Badge 0');
    const row = label.parentElement;
    const iconSpan = row.children[0];
    const tierSpan = row.children[2];

    const labelStyle = label.getAttribute('style') || '';
    expect(labelStyle).toContain('flex: 1');
    expect(labelStyle).toContain('min-width: 0px');
    expect(labelStyle).toContain('overflow-wrap: anywhere');

    expect((iconSpan.getAttribute('style') || '')).toContain('flex-shrink: 0');
    expect((tierSpan.getAttribute('style') || '')).toContain('flex-shrink: 0');
  });
});
