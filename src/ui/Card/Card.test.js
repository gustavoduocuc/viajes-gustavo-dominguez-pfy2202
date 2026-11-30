import { render, screen } from '@testing-library/react';
import { Card } from './Card';

// TODO: shows its content; marks itself disabled; renders as another element; keeps extra classes.

describe('The Card', () => {
  it('shows its content', () => {
    render(<Card>Cusco</Card>);

    expect(screen.getByText('Cusco')).toBeInTheDocument();
  });

  it('tells assistive technology when it is disabled', () => {
    render(<Card disabled>Agotado</Card>);

    expect(screen.getByText('Agotado')).toHaveAttribute('aria-disabled', 'true');
  });

  it('is not marked as disabled by default', () => {
    render(<Card>Disponible</Card>);

    expect(screen.getByText('Disponible')).not.toHaveAttribute('aria-disabled');
  });

  it('renders as the element it is asked to be', () => {
    render(<Card as="article">Cusco</Card>);

    expect(screen.getByRole('article')).toHaveTextContent('Cusco');
  });

  it('looks different when highlighted or disabled', () => {
    render(
      <>
        <Card>Normal</Card>
        <Card highlighted>Elegido</Card>
        <Card disabled>Agotado</Card>
      </>
    );

    const looks = ['Normal', 'Elegido', 'Agotado'].map((text) => screen.getByText(text).className);

    expect(new Set(looks).size).toBe(3);
  });

  it('keeps the classes it is given', () => {
    render(<Card className="mi-clase">Cusco</Card>);

    expect(screen.getByText('Cusco')).toHaveClass('mi-clase');
  });
});
