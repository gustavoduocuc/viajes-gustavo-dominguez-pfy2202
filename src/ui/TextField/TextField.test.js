import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TextField } from './TextField';

// TODO: shows its value under the label; reports typing; is a text input unless told otherwise; explains an error.

function renderField(props = {}) {
  return render(<TextField label="Salida desde" name="date" value="" onChange={() => {}} {...props} />);
}

describe('The Text Field', () => {
  it('shows its value under the label', () => {
    renderField({ value: 'Cusco' });

    expect(screen.getByLabelText('Salida desde')).toHaveValue('Cusco');
  });

  it('reports what the person types', () => {
    const onChange = jest.fn();
    renderField({ onChange });

    userEvent.type(screen.getByLabelText('Salida desde'), 'a');

    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('is a text input unless another type is given', () => {
    renderField();

    expect(screen.getByLabelText('Salida desde')).toHaveAttribute('type', 'text');
  });

  it('explains an error and links it to the field', () => {
    renderField({ error: 'Fecha no válida' });

    const field = screen.getByLabelText('Salida desde');

    expect(field).toBeInvalid();
    expect(field).toHaveAccessibleDescription('Fecha no válida');
  });

  it('does not show an error by default', () => {
    renderField();

    expect(screen.getByLabelText('Salida desde')).toBeValid();
  });
});
