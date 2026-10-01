import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { DataTable, type Column } from './DataTable';

interface Row {
  id: string;
  name: string;
  count: number | null;
}

const rows: Row[] = Array.from({ length: 23 }, (_, i) => ({
  id: String(i),
  name: `Campus ${String.fromCharCode(65 + i)}`,
  count: i === 5 ? null : i * 10,
}));

const columns: Column<Row>[] = [
  { key: 'name', header: 'Name', value: (r) => r.name, rowHeader: true },
  { key: 'count', header: 'Count', value: (r) => r.count, align: 'right' },
];

const firstCells = () =>
  within(screen.getAllByRole('rowgroup')[1]!)
    .getAllByRole('rowheader')
    .map((c) => c.textContent);

describe('DataTable', () => {
  it('paginates', async () => {
    render(<DataTable rows={rows} columns={columns} rowKey={(r) => r.id} caption="Test" />);
    expect(firstCells()).toHaveLength(10);
    expect(screen.getByText('Page 1 of 3')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /next page/i }));
    expect(screen.getByText('Page 2 of 3')).toBeInTheDocument();
    expect(firstCells()[0]).toBe('Campus K');
  });

  it('sorts descending then ascending, with nulls last', async () => {
    render(
      <DataTable
        rows={rows}
        columns={columns}
        rowKey={(r) => r.id}
        caption="Test"
        pageSizes={[50]}
      />,
    );
    const sortButton = screen.getByRole('button', { name: /count/i });
    await userEvent.click(sortButton);
    expect(firstCells()[0]).toBe('Campus W');
    expect(firstCells().at(-1)).toBe('Campus F');
    await userEvent.click(sortButton);
    expect(firstCells()[0]).toBe('Campus A');
    expect(firstCells().at(-1)).toBe('Campus F');
    expect(screen.getByRole('columnheader', { name: /count/i })).toHaveAttribute(
      'aria-sort',
      'ascending',
    );
  });

  it('filters by search and shows an empty message', async () => {
    render(<DataTable rows={rows} columns={columns} rowKey={(r) => r.id} caption="Test" />);
    await userEvent.type(screen.getByRole('searchbox'), 'campus k');
    expect(firstCells()).toEqual(['Campus K']);
    await userEvent.clear(screen.getByRole('searchbox'));
    await userEvent.type(screen.getByRole('searchbox'), 'zzz');
    expect(screen.getByText('No rows match your search.')).toBeInTheDocument();
  });

  it('handles an empty dataset', () => {
    render(<DataTable rows={[]} columns={columns} rowKey={(r) => r.id} caption="Test" />);
    expect(screen.getByText('No rows')).toBeInTheDocument();
  });
});
