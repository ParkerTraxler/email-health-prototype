import { flexRender, getCoreRowModel, useReactTable, type ColumnDef } from '@tanstack/react-table';
import { Badge, Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow } from '@tremor/react';
import type { DeliveryHistoryEntry, DeliveryStatus } from '../../types/report';

interface DeliveryHistoryTableProps {
  entries: DeliveryHistoryEntry[];
}

const statusMeta: Record<DeliveryStatus, { label: string; color: 'emerald' | 'red' | 'amber' }> = {
  sent: { label: 'Sent', color: 'emerald' },
  failed: { label: 'Failed', color: 'red' },
  pending: { label: 'Pending', color: 'amber' },
};

const columns: ColumnDef<DeliveryHistoryEntry>[] = [
  {
    accessorKey: 'sentAt',
    header: 'Date',
    cell: ({ row }) => new Date(row.original.sentAt).toLocaleString(),
  },
  {
    accessorKey: 'recipients',
    header: 'Recipients',
    cell: ({ row }) => row.original.recipients.join(', '),
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) => {
      const meta = statusMeta[row.original.status];
      return (
        <div>
          <Badge color={meta.color}>{meta.label}</Badge>
          {row.original.failureReason && (
            <p className="mt-1 text-xs text-gray-500 dark:text-dark-tremor-content">{row.original.failureReason}</p>
          )}
        </div>
      );
    },
  },
];

export function DeliveryHistoryTable({ entries }: DeliveryHistoryTableProps) {
  const table = useReactTable({ data: entries, columns, getCoreRowModel: getCoreRowModel(), getRowId: (r) => r.id });

  if (entries.length === 0) {
    return (
      <div className="rounded-tremor-default border border-dashed border-tremor-border p-6 text-center text-sm text-gray-400 dark:border-dark-tremor-border dark:text-dark-tremor-content-subtle">
        No deliveries yet — this schedule hasn't sent anything.
      </div>
    );
  }

  return (
    <Table>
      <TableHead>
        <TableRow>
          <TableHeaderCell className="w-48">Date</TableHeaderCell>
          <TableHeaderCell>Recipients</TableHeaderCell>
          <TableHeaderCell className="w-40">Status</TableHeaderCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {table.getRowModel().rows.map((row) => (
          <TableRow key={row.id}>
            {row.getVisibleCells().map((cell) => (
              <TableCell key={cell.id} className="whitespace-normal align-top">
                {flexRender(cell.column.columnDef.cell, cell.getContext())}
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
