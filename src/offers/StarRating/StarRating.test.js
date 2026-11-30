import { render, screen } from '@testing-library/react';
import { StarRating } from './StarRating';

// TODO: names the stars in singular for one star; names them in plural for several.

describe('The Star Rating', () => {
  it('names a single star in singular', () => {
    render(<StarRating count={1} />);

    expect(screen.getByRole('img', { name: '1 estrella' })).toBeInTheDocument();
  });

  it('names several stars in plural', () => {
    render(<StarRating count={4} />);

    expect(screen.getByRole('img', { name: '4 estrellas' })).toBeInTheDocument();
  });
});
