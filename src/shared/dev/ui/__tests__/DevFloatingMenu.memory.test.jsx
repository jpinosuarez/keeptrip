/** @vitest-environment jsdom */
import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import DevFloatingMenu from '../DevFloatingMenu';
import { getDevMemoryMode, setDevMemoryMode } from '@shared/dev/devMemoryOverride';

vi.mock('@shared/firebase', () => ({ auth: { currentUser: null } }));
vi.mock('@shared/dev/ensureDevSession', () => ({ ensureDevSession: vi.fn() }));
vi.mock('@shared/dev/seedDevData', () => ({ clearDevData: vi.fn() }));

const renderMenu = () => render(
  <MemoryRouter>
    <DevFloatingMenu onClose={vi.fn()} />
  </MemoryRouter>
);

afterEach(() => {
  cleanup();
  setDevMemoryMode('auto');
  window.localStorage.clear();
  window.sessionStorage.clear();
});

describe('DevFloatingMenu · Memory Capsule simulator', () => {
  it('renders the time capsule section with all mode pills and reset action', () => {
    renderMenu();

    expect(screen.getByTestId('dev-floating-memory')).toBeInTheDocument();
    ['auto', 'exact_day', 'same_month', 'thematic_food', 'thematic_view', 'thematic_favorite_stop']
      .forEach((mode) => {
        expect(screen.getByTestId(`dev-memory-mode-${mode}`)).toBeInTheDocument();
      });
    expect(screen.getByTestId('dev-memory-reset-seen')).toHaveTextContent('devDock.memory.resetSeen');
  });

  it('persists the selected simulation mode and highlights the active pill', () => {
    renderMenu();

    fireEvent.click(screen.getByTestId('dev-memory-mode-same_month'));

    expect(getDevMemoryMode()).toBe('same_month');
    expect(screen.getByTestId('dev-memory-mode-same_month').className).toContain('bg-[#FF6B35]/20');

    fireEvent.click(screen.getByTestId('dev-memory-mode-auto'));
    expect(getDevMemoryMode()).toBe('auto');
  });

  it('resets the "seen today" markers from the DEV panel', () => {
    window.localStorage.setItem('keeptrip_memory_seen_2026-05-04', '["memory-id"]');
    renderMenu();

    fireEvent.click(screen.getByTestId('dev-memory-reset-seen'));

    expect(window.localStorage.getItem('keeptrip_memory_seen_2026-05-04')).toBeNull();
  });
});
