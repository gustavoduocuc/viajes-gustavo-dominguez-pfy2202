import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SelectField } from './SelectField';

// TODO: lists its options; reports a change; explains an error and links it to the field; has no error by default.

const options = ['Todas', 'Europa', 'Asia'];

function renderField(props = {}) {
  return render(<SelectField label="Región" name="region" options={options} value="Todas" onChange={() => {}} {...props} />);
}

describe('The Select Field', () => {
  it('lists every option under its label', () => {
    renderField();

    expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual(options);
    expect(screen.getByLabelText('Región')).toHaveValue('Todas');
  });

  it('reports the option the person chooses', () => {
    const onChange = jest.fn();
    renderField({ onChange });

    userEvent.selectOptions(screen.getByLabelText('Región'), 'Europa');

    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('explains an error and links it to the field', () => {
    renderField({ error: 'Elige una región' });

    const field = screen.getByLabelText('Región');

    expect(field).toBeInvalid();
    expect(field).toHaveAccessibleDescription('Elige una región');
  });

  it('does not show an error by default', () => {
    renderField();

    expect(screen.getByLabelText('Región')).toBeValid();
    expect(screen.queryByText('Elige una región')).not.toBeInTheDocument();
  });
});
