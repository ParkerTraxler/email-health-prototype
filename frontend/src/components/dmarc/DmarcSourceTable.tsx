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
        <div className="font-medium text-gray-800 dark:text-dark-tremor-content-strong">
          {row.original.sourceName}
        </div>
        <div className="text-xs text-gray-400 dark:text-dark-tremor-content-subtle">{row.original.sourceIp}</div>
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
      <p className="mt-1 text-sm text-gray-500 dark:text-dark-tremor-content">
        Grouped by source — each row summarizes many raw report records for that sender.
      </p>
      <Table className="mt-4 table-fixed">
        <TableHead>
          <TableRow>
            <TableHeaderCell className="w-[26%]">Source</TableHeaderCell>
            <TableHeaderCell className="w-[12%]">Volume</TableHeaderCell>
            <TableHeaderCell className="w-[12%]">Passed</TableHeaderCell>
            <TableHeaderCell className="w-[12%]">Failed</TableHeaderCell>
            <TableHeaderCell className="w-[22%]">SPF / DKIM</TableHeaderCell>
            <TableHeaderCell className="w-[16%]">Recognized</TableHeaderCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {table.getRowModel().rows.map((row) => (
            <TableRow
              key={row.id}
              className={clsx(row.original.isUnrecognized && 'bg-red-50 dark:bg-red-950/40')}
            >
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
