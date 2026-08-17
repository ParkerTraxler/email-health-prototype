import { useState } from 'react';
import { Badge, Button, Card, Text } from '@tremor/react';
import type { DmarcForensicEntry } from '../../types/dmarc';

interface DmarcForensicListProps {
  entries: DmarcForensicEntry[];
}

function ForensicEntryRow({ entry }: { entry: DmarcForensicEntry }) {
  const [revealed, setRevealed] = useState(false);

  return (
    <Card className="!p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Text className="text-xs text-gray-400">{new Date(entry.timestamp).toLocaleString()}</Text>
          <p className="mt-1 text-sm font-medium text-gray-800">{entry.failureReason}</p>
          <p className="text-xs text-gray-500">Source IP: {entry.sourceIp}</p>
        </div>
        <Button
          size="xs"
          variant="secondary"
          color={revealed ? 'gray' : 'red'}
          onClick={() => setRevealed((v) => !v)}
        >
          {revealed ? 'Hide details' : 'Reveal message details'}
        </Button>
      </div>

      {revealed ? (
        <div className="mt-3 rounded-md border border-gray-200 bg-gray-50 p-3 text-xs">
          <p className="mb-2">
            <span className="font-semibold text-gray-600">Subject: </span>
            <span className="font-mono text-gray-700">{entry.subject}</span>
          </p>
          <div className="space-y-0.5 font-mono text-gray-500">
            {Object.entries(entry.headers).map(([key, value]) => (
              <div key={key}>
                {key}: {value}
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="mt-3 flex items-center gap-2 rounded-md border border-dashed border-gray-200 bg-gray-50 p-3 text-xs text-gray-400">
          <Badge color="gray">Redacted</Badge>
          Subject line and headers contain real message metadata — hidden by default.
        </div>
      )}
    </Card>
  );
}

export function DmarcForensicList({ entries }: DmarcForensicListProps) {
  if (entries.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-gray-200 bg-white py-16 text-center">
        <p className="text-sm font-medium text-gray-700">No forensic reports in this range</p>
        <p className="mt-1 max-w-sm text-xs text-gray-400">
          Forensic reports are individual failure samples from receiving mail servers. No news is good news — this
          domain hasn't triggered any in the last 30 days.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {entries.map((entry) => (
        <ForensicEntryRow key={entry.id} entry={entry} />
      ))}
    </div>
  );
}
