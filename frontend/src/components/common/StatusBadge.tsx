import { Badge } from '@tremor/react';
import type { StatusLevel } from '../../types/common';
import { statusLevelMeta } from '../../types/common';

export function StatusBadge({ status }: { status: StatusLevel }) {
  const meta = statusLevelMeta[status];
  return <Badge color={meta.color}>{meta.label}</Badge>;
}
