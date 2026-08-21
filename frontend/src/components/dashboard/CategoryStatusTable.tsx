import { Fragment, useState } from 'react';
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
} from '@tanstack/react-table';
import { Card, Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow, Title } from '@tremor/react';
import type { CategoryStatus } from '../../types/domain';
import { StatusBadge } from '../common/StatusBadge';
import { InfoTooltip } from '../common/InfoTooltip';

interface CategoryStatusTableProps {
  categories: CategoryStatus[];
}

const columns: ColumnDef<CategoryStatus>[] = [
  {
    accessorKey: 'label',
    header: 'Category',
    cell: ({ row }) => (
      <span className="inline-flex items-center font-medium text-gray-800 dark:text-dark-tremor-content-strong">
        {row.original.label}
        <InfoTooltip text={row.original.whatIsThis} />
      </span>
    ),
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) => <StatusBadge status={row.original.status} />,
  },
  {
    accessorKey: 'summary',
    header: 'Summary',
    cell: ({ row }) => (
      <span className="text-gray-600 dark:text-dark-tremor-content">{row.original.summary}</span>
    ),
  },
  {
    accessorKey: 'weight',
    header: 'Score Weight',
    cell: ({ row }) => (
      <span className="text-gray-400 dark:text-dark-tremor-content-subtle">{row.original.weight} pts</span>
    ),
  },
];

export function CategoryStatusTable({ categories }: CategoryStatusTableProps) {
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

  const table = useReactTable({
    data: categories,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getRowId: (row) => row.id,
  });

  function toggle(id: string) {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <Card>
      <Title>Category Status</Title>
      <Table className="mt-4">
        <TableHead>
          <TableRow>
            <TableHeaderCell className="w-48">Category</TableHeaderCell>
            <TableHeaderCell className="w-28">Status</TableHeaderCell>
            <TableHeaderCell>Summary</TableHeaderCell>
            <TableHeaderCell className="w-28">Score Weight</TableHeaderCell>
            <TableHeaderCell className="w-10" />
          </TableRow>
        </TableHead>
        <TableBody>
          {table.getRowModel().rows.map((row) => {
            const isExpanded = expandedIds.has(row.original.id);
            return (
              <Fragment key={row.id}>
                <TableRow
                  className="cursor-pointer hover:bg-gray-50 dark:hover:bg-dark-tremor-background-subtle"
                  onClick={() => toggle(row.original.id)}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id} className="whitespace-normal align-top">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                  <TableCell className="align-top text-gray-400 dark:text-dark-tremor-content-subtle">
                    {isExpanded ? '\u2212' : '+'}
                  </TableCell>
                </TableRow>
                {isExpanded && (
                  <TableRow key={`${row.id}-detail`}>
                    <TableCell
                      colSpan={5}
                      className="whitespace-normal bg-gray-50 dark:bg-dark-tremor-background-subtle"
                    >
                      <ul className="list-inside list-disc space-y-1 text-xs text-gray-500 dark:text-dark-tremor-content-subtle">
                        {row.original.technicalDetail.map((line, i) => (
                          <li key={i} className="whitespace-normal break-words font-mono">
                            {line}
                          </li>
                        ))}
                      </ul>
                    </TableCell>
                  </TableRow>
                )}
              </Fragment>
            );
          })}
        </TableBody>
      </Table>
    </Card>
  );
}
