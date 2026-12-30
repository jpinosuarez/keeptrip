// @vitest-environment jsdom
import { describe, test, expect, vi, afterEach, beforeEach } from 'vitest';
import React, { StrictMode } from 'react';
import { render, screen, cleanup, fireEvent, act } from '@testing-library/react';

// lucide-react and framer-motion are globally aliased to light stubs in vite.config.js (VITEST).

vi.mock('react-i18next', async () => {
  const actual = await vi.importActual('react-i18next');
  return {
    ...actual,
    useTranslation: vi.fn(() => ({
      t: vi.fn((key) => key),
      i18n: { language: 'es' },
    })),
  };
});

const mockUsuario = { uid: 'u1' };
const mockAuthReturn = { usuario: mockUsuario };
vi.mock('@app/providers/AuthContext', () => ({ useAuth: () => mockAuthReturn }));

const mockPushToast = vi.fn();
const mockToastReturn = { pushToast: mockPushToast };
vi.mock('@app/providers/ToastContext', () => ({ useToast: () => mockToastReturn }));

const mockGaleria = {
  fotos: [],
  uploading: false,
  limpiar: vi.fn(),
  cambiarPortada: vi.fn(),
  eliminar: vi.fn(),
  actualizarCaption: vi.fn(),
};
vi.mock('@shared/lib/hooks/useGaleriaViaje', () => ({ useGaleriaViaje: () => mockGaleria }));

vi.mock('@shared/firebase', () => ({ db: {}, storage: {} }));

const mockUpload = { iniciarSubida: vi.fn(), getEstadoViaje: () => ({}) };
vi.mock('@app/providers/UploadContext', () => ({ useUpload: () => mockUpload }));

// Hydration READS (collection/getDocs) are allowed, as is the operational-flags
// listener (doc/onSnapshot). No write API (setDoc/updateDoc/writeBatch/deleteDoc)
// is mocked, so any Cancel path that tries to persist throws loudly.
vi.mock('firebase/firestore', () => ({
  doc: vi.fn(() => ({})),
  onSnapshot: vi.fn(() => () => {}),
  collection: vi.fn(),
  getDocs: vi.fn(async () => ({ docs: [] })),
  query: vi.fn(),
  where: vi.fn(),
}));

// The save pipeline is out of scope for the Cancel regression; stub the hook so
// no Firestore write can ever leak from the modal while cancelling.
const mockHandleSave = vi.fn();
vi.mock('../../model/hooks/useEdicionModalSave', () => ({
  useEdicionModalSave: () => mockHandleSave,
}));

import EdicionModal from '../EdicionModal';

afterEach(() => cleanup());
beforeEach(() => vi.clearAllMocks());

const BASE_VIAJE = {
  id: 'trip-roma',
  titulo: 'Escapada a Roma',
  nombreEspanol: 'Italia',
  code: 'IT',
  fechaInicio: '2026-05-01',
  fechaFin: '2026-05-04',
  paradas: [
    {
      id: 's1',
      nombre: 'Roma',
      paisCodigo: 'IT',
      coordenadas: [12.4964, 41.9028],
      fecha: '2026-05-01',
      fechaLlegada: '2026-05-01',
      fechaSalida: '2026-05-04',
    },
  ],
};

const buildViaje = () => structuredClone(BASE_VIAJE);

// The modal renders through createPortal(document.body). jsdom has no layout, so
// userEvent pointer hit-testing is unreliable for portaled trees; the repo
// convention for component-internal clicks is native HTMLElement.click() wrapped
// in act (see EditorFocusPanel.test.jsx). fireEvent dispatches targeted
// change/blur/keydown events directly on their target nodes.
const clickButton = async (name) => {
  await act(async () => {
    screen.getByRole('button', { name }).click();
  });
};

const openStopsTab = async () => {
  await clickButton('tabs.stops');
  await screen.findByText('Roma');
};

describe('EdicionModal Cancel (single-click close contract)', () => {
  test('existing trip without edits: Cancel closes on the first click and never empties paradas', async () => {
    const onClose = vi.fn();
    const onSave = vi.fn();
    const { rerender } = render(
      <EdicionModal viaje={buildViaje()} onClose={onClose} onSave={onSave} esBorrador={false} />
    );

    await openStopsTab();
    expect(screen.getByText('Roma')).toBeInTheDocument();

    const cancelBtn = screen.getByRole('button', { name: 'button.cancel' });
    const saveBtn = screen.getByRole('button', { name: 'button.save' });
    expect(cancelBtn).toHaveAttribute('type', 'button');
    expect(saveBtn).toHaveAttribute('type', 'button');

    await clickButton('button.cancel');

    // Single click closes exactly once - no discard step, no double-fire.
    expect(onClose).toHaveBeenCalledTimes(1);

    // Stops were NOT wiped while the modal is still mounted (no empty-stops flash).
    expect(screen.getByText('Roma')).toBeInTheDocument();

    // Parent nulls `viaje` before unmounting: the modal renders nothing (guard),
    // never an empty-stops flash, and never double-closes.
    rerender(<EdicionModal viaje={null} onClose={onClose} onSave={onSave} esBorrador={false} />);
    expect(screen.queryByTestId('edicion-modal-cancel')).not.toBeInTheDocument();
    expect(screen.queryByText('Roma')).not.toBeInTheDocument();
    expect(onClose).toHaveBeenCalledTimes(1);

    // Zero saves / zero Firestore writes on Cancel.
    expect(onSave).not.toHaveBeenCalled();
    expect(mockHandleSave).not.toHaveBeenCalled();
  });

  test('with edited stops: Cancel closes on the first click, keeps stops and never mutates the parent trip', async () => {
    const onClose = vi.fn();
    const onSave = vi.fn();
    const viaje = buildViaje();

    render(<EdicionModal viaje={viaje} onClose={onClose} onSave={onSave} esBorrador={false} />);
    await openStopsTab();

    // Real user edit: toggle the stop as favorite (lives only in the modal draft).
    await clickButton('stopDrawer.favorite');
    expect(screen.getByRole('button', { name: 'stopDrawer.favorite' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText('Roma')).toBeInTheDocument();

    await clickButton('button.cancel');

    expect(onClose).toHaveBeenCalledTimes(1);
    // Stops still on screen -> no premature wipe / empty-stops flash.
    expect(screen.getByText('Roma')).toBeInTheDocument();
    // Parent trip data untouched by the modal draft.
    expect(viaje.paradas[0].esFavorita).toBeUndefined();
    expect(onSave).not.toHaveBeenCalled();
    expect(mockHandleSave).not.toHaveBeenCalled();
  });

  test('active date input onBlur racing with the Cancel click keeps stops and the parent untouched', async () => {
    const onClose = vi.fn();
    const onSave = vi.fn();
    const viaje = buildViaje();

    render(<EdicionModal viaje={viaje} onClose={onClose} onSave={onSave} esBorrador={false} />);
    await openStopsTab();

    const arrivalInput = screen.getAllByDisplayValue('2026-05-01')[0];
    await act(async () => {
      arrivalInput.focus();
      fireEvent.change(arrivalInput, { target: { value: '2026-05-02' } });
      // Native button clicks do not move focus in jsdom, so simulate the real DOM
      // order explicitly: the input blurs (onBlur -> setParadas) BEFORE the click.
      fireEvent.blur(arrivalInput);
    });
    await clickButton('button.cancel');

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Roma')).toBeInTheDocument();
    // Parent trip data untouched by the modal draft.
    expect(viaje.paradas[0].fechaLlegada).toBe('2026-05-01');
    expect(onSave).not.toHaveBeenCalled();
    expect(mockHandleSave).not.toHaveBeenCalled();
  });

  test('reopening the same trip rehydrates the original stops and does not leak the discarded draft edit', async () => {
    const onClose = vi.fn();
    const onSave = vi.fn();

    const { rerender } = render(
      <EdicionModal viaje={buildViaje()} onClose={onClose} onSave={onSave} esBorrador={false} />
    );
    await openStopsTab();

    // Draft edit -> Cancel (discard).
    await clickButton('stopDrawer.favorite');
    expect(screen.getByRole('button', { name: 'stopDrawer.favorite' })).toHaveAttribute('aria-pressed', 'true');
    await clickButton('button.cancel');
    expect(onClose).toHaveBeenCalledTimes(1);

    // Parent nulls `viaje`: the guard renders nothing (no empty-stops flash).
    rerender(<EdicionModal viaje={null} onClose={onClose} onSave={onSave} esBorrador={false} />);
    expect(screen.queryByTestId('edicion-modal-cancel')).not.toBeInTheDocument();

    // Reopen the SAME trip id with a fresh reference: original stops rehydrate and
    // the discarded draft favorite must NOT leak back in.
    rerender(<EdicionModal viaje={buildViaje()} onClose={onClose} onSave={onSave} esBorrador={false} />);
    await openStopsTab();
    expect(screen.getByText('Roma')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'stopDrawer.favorite' })).toHaveAttribute('aria-pressed', 'false');

    // Guard was reset by the trip-id effect, so Cancel closes again on the first click.
    await clickButton('button.cancel');
    expect(onClose).toHaveBeenCalledTimes(2);
    expect(onSave).not.toHaveBeenCalled();
    expect(mockHandleSave).not.toHaveBeenCalled();
  });

  test('React 19 StrictMode: double mount keeps hydration intact and never duplicates the close', async () => {
    const onClose = vi.fn();
    const onSave = vi.fn();

    render(
      <StrictMode>
        <EdicionModal viaje={buildViaje()} onClose={onClose} onSave={onSave} esBorrador={false} />
      </StrictMode>
    );

    await openStopsTab();
    expect(screen.getByText('Roma')).toBeInTheDocument();

    await clickButton('button.cancel');
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Roma')).toBeInTheDocument();
    expect(onSave).not.toHaveBeenCalled();
    expect(mockHandleSave).not.toHaveBeenCalled();
  });

  test('Escape also closes exactly once and preserves the stops', async () => {
    const onClose = vi.fn();
    const onSave = vi.fn();

    render(<EdicionModal viaje={buildViaje()} onClose={onClose} onSave={onSave} esBorrador={false} />);
    await openStopsTab();

    await act(async () => {
      fireEvent.keyDown(window, { key: 'Escape' });
    });

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Roma')).toBeInTheDocument();
    expect(onSave).not.toHaveBeenCalled();
    expect(mockHandleSave).not.toHaveBeenCalled();
  });
});
