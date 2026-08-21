import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Badge, Button, Callout, Card, Text, TextInput, Title } from '@tremor/react';
import { useAddDomain } from '../hooks/useEmailHealthQueries';
import { InfoTooltip } from '../components/common/InfoTooltip';

const DOMAIN_PATTERN = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/i;

export function AddDomainPage() {
  const navigate = useNavigate();
  const addDomain = useAddDomain();

  const [name, setName] = useState('');
  const [nameError, setNameError] = useState<string | null>(null);

  const [selectorDraft, setSelectorDraft] = useState('');
  const [selectorError, setSelectorError] = useState<string | null>(null);
  const [selectors, setSelectors] = useState<string[]>([]);

  function addSelector() {
    const selector = selectorDraft.trim();
    if (!selector) return;
    if (/\s/.test(selector)) {
      setSelectorError('Selectors can\'t contain spaces.');
      return;
    }
    if (selectors.includes(selector)) {
      setSelectorError('That selector is already on the list.');
      return;
    }
    setSelectors([...selectors, selector]);
    setSelectorDraft('');
    setSelectorError(null);
  }

  function removeSelector(selector: string) {
    setSelectors(selectors.filter((s) => s !== selector));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setNameError('Enter a domain name.');
      return;
    }
    if (!DOMAIN_PATTERN.test(trimmedName)) {
      setNameError('Enter a valid domain name, e.g. example.com.');
      return;
    }
    setNameError(null);
    addDomain.mutate(
      { name: trimmedName, dkimSelectors: selectors },
      { onSuccess: (domain) => navigate(`/domains/${domain.id}`) },
    );
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <Title>Add Domain</Title>
        <Text className="mt-1">
          Register a domain for monitoring. Checks (DNS/MX, blacklist, SPF/DKIM, DMARC, MTA-STS, SMTP diagnostics)
          are queued to run after it's added — there's no health data yet.
        </Text>
      </div>

      <Card>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <Text className="mb-1">Domain name</Text>
            <TextInput
              value={name}
              onValueChange={(value) => {
                setName(value);
                setNameError(null);
              }}
              placeholder="example.com"
              error={Boolean(nameError)}
            />
            {nameError && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{nameError}</p>}
          </div>

          <div>
            <span className="inline-flex items-center">
              <Text>DKIM selectors (optional)</Text>
              <InfoTooltip text="DKIM selectors aren't discoverable via DNS. Common selectors are auto-probed automatically — add one here only if this domain uses a custom selector." />
            </span>
            <div className="mt-1 flex gap-2">
              <TextInput
                value={selectorDraft}
                onValueChange={(value) => {
                  setSelectorDraft(value);
                  setSelectorError(null);
                }}
                placeholder="e.g. google, s1"
                error={Boolean(selectorError)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addSelector();
                  }
                }}
              />
              <Button type="button" variant="secondary" onClick={addSelector}>
                Add
              </Button>
            </div>
            {selectorError && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{selectorError}</p>}
            {selectors.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {selectors.map((selector) => (
                  <Badge key={selector} color="gray">
                    <span className="inline-flex items-center gap-1.5">
                      {selector}
                      <button
                        type="button"
                        onClick={() => removeSelector(selector)}
                        aria-label={`Remove ${selector}`}
                        className="rounded-full text-gray-400 hover:text-gray-700 dark:hover:text-dark-tremor-content-strong"
                      >
                        ×
                      </button>
                    </span>
                  </Badge>
                ))}
              </div>
            )}
          </div>

          {addDomain.isError && (
            <Callout title="Couldn't add this domain" color="red">
              {addDomain.error instanceof Error ? addDomain.error.message : 'Unexpected error.'}
            </Callout>
          )}

          <div className="flex gap-3">
            <Button type="submit" loading={addDomain.isPending}>
              Add Domain
            </Button>
            <Link to="/">
              <Button type="button" variant="secondary">
                Cancel
              </Button>
            </Link>
          </div>
        </form>
      </Card>
    </div>
  );
}
