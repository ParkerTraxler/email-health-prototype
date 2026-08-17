import { flexRender, getCoreRowModel, useReactTable, type ColumnDef } from '@tanstack/react-table';
import { Badge, Card, Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow, Title } from '@tremor/react';
import clsx from 'clsx';
import type { DmarcSourceRow } from '../../types/dmarc';

interface DmarcSourceTableProps {
  sources: DmarcSourceRow[];
}

const columns: ColumnDef<DmarcSourceRow>[] = [
  {
    accessorKey: 'sourceName',
    header: 'Source',
    cell: ({ row }) => (
      <div>
        <div className="font-medium text-gray-800">{row.original.sourceName}</div>
        <div className="text-xs text-gray-400">{row.original.sourceIp}</div>
      </div>
    ),
  },
  {
    accessorKey: 'volume',
    header: 'Volume',
    cell: ({ row }) => row.original.volume.toLocaleString(),
  },
  {
    accessorKey: 'passCount',
    header: 'Passed',
    cell: ({ row }) => <span className="text-emerald-600">{row.original.passCount.toLocaleString()}</span>,
  },
  {
    accessorKey: 'failCount',
    header: 'Failed',
    cell: ({ row }) => <span className="text-red-600">{row.original.failCount.toLocaleString()}</span>,
  },
  {
    id: 'alignment',
    header: 'SPF / DKIM',
    cell: ({ row }) => (
      <div className="flex gap-1">
        <Badge color={row.original.spfAligned ? 'emerald' : 'red'}>
          SPF {row.original.spfAligned ? 'OK' : 'Fail'}
        </Badge>
        <Badge color={row.original.dkimAligned ? 'emerald' : 'red'}>
          DKIM {row.original.dkimAligned ? 'OK' : 'Fail'}
        </Badge>
      </div>
    ),
  },
  {
    id: 'recognized',
    header: 'Recognized',
    cell: ({ row }) =>
      row.original.isUnrecognized ? (
        <Badge color="red">Unrecognized source</Badge>
      ) : (
        <Badge color="gray">Known sender</Badge>
      ),
  },
];

export function DmarcSourceTable({ sources }: DmarcSourceTableProps) {
  const table = useReactTable({
    data: sources,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getRowId: (row) => row.id,
  });

  return (
    <Card>
      <Title>Sending Sources</Title>
      <p className="mt-1 text-sm text-gray-500">
        Grouped by source — each row summarizes many raw report records for that sender.
      </p>
      <Table className="mt-4">
        <TableHead>
          <TableRow>
            {table.getHeaderGroups()[0].headers.map((header) => (
              <TableHeaderCell key={header.id}>
                {flexRender(header.column.columnDef.header, header.getContext())}
              </TableHeaderCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {table.getRowModel().rows.map((row) => (
            <TableRow key={row.id} className={clsx(row.original.isUnrecognized && 'bg-red-50')}>
              {row.getVisibleCells().map((cell) => (
                <TableCell key={cell.id} className="whitespace-normal align-top">
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  );
}
