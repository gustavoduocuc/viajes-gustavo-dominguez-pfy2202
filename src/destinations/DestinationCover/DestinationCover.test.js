import { render } from '@testing-library/react';
import { DestinationCover } from './DestinationCover';

// TODO: has a look per known region; falls back to a neutral look; keeps extra classes; stays hidden from assistive technology.

function coverClassFor(region) {
  const view = render(<DestinationCover region={region} />);
  return view.container.innerHTML;
}

describe('The Destination Cover', () => {
  it('looks different for each known region', () => {
    const covers = ['Sudamérica', 'Europa', 'Asia', 'África', 'Caribe y Centroamérica'].map(coverClassFor);

    expect(new Set(covers).size).toBe(5);
  });

  it('falls back to a neutral look for an unknown region', () => {
    expect(coverClassFor('Región nueva')).toContain('bg-region-neutral');
  });

  it('keeps the classes it is given', () => {
    const view = render(<DestinationCover className="mi-clase" region="Asia" />);

    expect(view.container.innerHTML).toContain('mi-clase');
  });

  it('is decorative: assistive technology ignores it', () => {
    const view = render(<DestinationCover region="Asia" />);

    expect(view.container.innerHTML).toContain('aria-hidden="true"');
  });
});
