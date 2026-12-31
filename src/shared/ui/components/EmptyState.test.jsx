/** @vitest-environment jsdom */
import React from 'react';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import EmptyState from './EmptyState';

afterEach(() => cleanup());

const TestIcon = ({ size }) => <svg data-testid="empty-state-icon" width={size} height={size} />;

describe('EmptyState', () => {
  it('renders the icon, title and description with the fluid 420px width', () => {
    render(
      <EmptyState
        icon={TestIcon}
        title="Tu mundo te espera"
        description="Marca tu primer destino y observa cómo se despliega tu historia."
      />
    );

    expect(screen.getByTestId('empty-state-icon')).toBeInTheDocument();
    expect(screen.getByText('Tu mundo te espera')).toBeInTheDocument();
    expect(
      screen.getByText('Marca tu primer destino y observa cómo se despliega tu historia.')
    ).toBeInTheDocument();

    const root = screen.getByTestId('empty-state');
    expect(root).toHaveClass('max-w-[420px]');
    expect(root).toHaveClass('w-full');
  });

  it('fires the primary CTA and exposes an accessible >= 44px button', () => {
    const onCtaClick = vi.fn();
    render(
      <EmptyState title="Vacío" ctaLabel="Registrar primera aventura" onCtaClick={onCtaClick} />
    );

    const cta = screen.getByRole('button', { name: 'Registrar primera aventura' });
    expect(cta).toHaveAttribute('type', 'button');
    expect(cta).toHaveClass('min-h-[44px]');

    fireEvent.click(cta);
    expect(onCtaClick).toHaveBeenCalledTimes(1);
  });

  it('omits the CTA when ctaLabel or onCtaClick is missing', () => {
    const { rerender } = render(<EmptyState title="Vacío" ctaLabel="Crear" />);
    expect(screen.queryByRole('button')).toBeNull();

    rerender(<EmptyState title="Vacío" onCtaClick={() => {}} />);
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('renders the secondary action slot when provided', () => {
    render(<EmptyState title="Vacío" secondaryAction={<a href="/ayuda">Ver ayuda</a>} />);
    expect(screen.getByRole('link', { name: 'Ver ayuda' })).toBeInTheDocument();
  });
});
