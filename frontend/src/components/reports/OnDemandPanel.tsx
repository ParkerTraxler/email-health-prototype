import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Button, Callout, Card, Text, Title } from '@tremor/react';
import { requestPdfExport, requestShareableLink } from '../../api/reports';

interface OnDemandPanelProps {
  domainId: string;
}

export function OnDemandPanel({ domainId }: OnDemandPanelProps) {
  const [linkCopied, setLinkCopied] = useState(false);
  const exportMutation = useMutation({ mutationFn: () => requestPdfExport(domainId) });
  const linkMutation = useMutation({ mutationFn: () => requestShareableLink(domainId) });

  async function handleCopyLink() {
    setLinkCopied(false);
    const result = await linkMutation.mutateAsync();
    await navigator.clipboard.writeText(result.url);
    setLinkCopied(true);
  }

  return (
    <Card>
      <Title>One-Time Export</Title>
      <Text className="mt-1">
        Generates the report shown in the preview, right now, using the content configuration above.
      </Text>
      <div className="mt-4 flex flex-wrap gap-3">
        <Button onClick={() => exportMutation.mutate()} loading={exportMutation.isPending}>
          Export as PDF
        </Button>
        <Button variant="secondary" onClick={handleCopyLink} loading={linkMutation.isPending}>
          {linkCopied ? 'Link copied!' : 'Copy shareable link'}
        </Button>
      </div>

      {exportMutation.isSuccess && (
        <Callout className="mt-4" title="Export ready" color="emerald">
          {exportMutation.data.fileName} — this is a mock export; real PDF rendering is a backend job (see
          ASSUMPTIONS.md).
        </Callout>
      )}
      {exportMutation.isError && (
        <Callout className="mt-4" title="Couldn't generate the export" color="red">
          {exportMutation.error instanceof Error ? exportMutation.error.message : 'Unexpected error.'}
        </Callout>
      )}
      {linkMutation.isSuccess && linkCopied && (
        <Callout className="mt-4" title="Link copied to clipboard" color="emerald">
          {linkMutation.data.url}
        </Callout>
      )}
    </Card>
  );
}
