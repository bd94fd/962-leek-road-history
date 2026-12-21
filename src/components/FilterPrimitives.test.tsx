import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { EmptyFilterState } from './EmptyFilterState';
import { SearchInput } from './SearchInput';

describe('SearchInput', () => {
  it('renders an accessible sr-only label, placeholder, and current value', () => {
    render(
      <SearchInput
        id="test-search"
        label="Search test records"
        value="Hanley"
        onChange={vi.fn()}
        placeholder="Filter records..."
        clearLabel="Clear test search"
      />
    );

    const input = screen.getByLabelText('Search test records') as HTMLInputElement;
    expect(input.id).toBe('test-search');
    expect(input.type).toBe('search');
    expect(input.placeholder).toBe('Filter records...');
    expect(input.value).toBe('Hanley');
  });

  it('invokes onChange when typing and clears value when clicking clear button', () => {
    const onChange = vi.fn();
    const { rerender } = render(
      <SearchInput
        id="test-search"
        label="Search test records"
        value=""
        onChange={onChange}
        placeholder="Filter..."
        clearLabel="Clear test search"
      />
    );

    expect(screen.queryByRole('button', { name: 'Clear test search' })).toBeNull();

    const input = screen.getByLabelText('Search test records');
    fireEvent.change(input, { target: { value: '1891' } });
    expect(onChange).toHaveBeenCalledWith('1891');

    rerender(
      <SearchInput
        id="test-search"
        label="Search test records"
        value="1891"
        onChange={onChange}
        placeholder="Filter..."
        clearLabel="Clear test search"
      />
    );

    const clearBtn = screen.getByRole('button', { name: 'Clear test search' });
    fireEvent.click(clearBtn);
    expect(onChange).toHaveBeenCalledWith('');
  });

  it('applies widthClass and editorial variant styling when specified', () => {
    const { container } = render(
      <SearchInput
        id="editorial-search"
        label="Search gallery"
        value=""
        onChange={vi.fn()}
        placeholder="Search gallery..."
        clearLabel="Clear gallery search"
        widthClass="sm:max-w-md"
        variant="editorial"
      />
    );

    expect(container.firstElementChild?.className).toContain('sm:max-w-md');
    const input = screen.getByLabelText('Search gallery');
    expect(input.className).toContain('rounded-xl');
    expect(input.className).toContain('min-h-[42px]');
  });
});

describe('EmptyFilterState', () => {
  it('renders the message without a button when onReset or resetLabel is omitted', () => {
    render(<EmptyFilterState message="No matching records found." />);
    expect(screen.getByText('No matching records found.')).toBeTruthy();
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('renders and triggers the reset button when both resetLabel and onReset are provided', () => {
    const onReset = vi.fn();
    render(
      <EmptyFilterState
        message="No matching images."
        resetLabel="Reset filters"
        onReset={onReset}
        variant="editorial"
      />
    );

    const btn = screen.getByRole('button', { name: 'Reset filters' });
    expect(btn.className).toContain('rounded-xl');
    fireEvent.click(btn);
    expect(onReset).toHaveBeenCalledTimes(1);
  });

  it('applies distinct container classes for inset, card, and editorial variants', () => {
    const { container: insetContainer } = render(
      <EmptyFilterState message="Inset" variant="inset" />
    );
    const { container: cardContainer } = render(<EmptyFilterState message="Card" variant="card" />);
    const { container: editorialContainer } = render(
      <EmptyFilterState message="Editorial" variant="editorial" />
    );

    expect(insetContainer.firstElementChild?.className).toContain('bg-paper-bg');
    expect(cardContainer.firstElementChild?.className).toContain('bg-card-surface rounded-xl');
    expect(editorialContainer.firstElementChild?.className).toContain(
      'bg-card-surface rounded-2xl'
    );
  });
});
