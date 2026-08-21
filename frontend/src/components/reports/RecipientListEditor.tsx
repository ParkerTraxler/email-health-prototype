import { useState } from 'react';
import { Badge, Button, TextInput } from '@tremor/react';

interface RecipientListEditorProps {
  recipients: string[];
  onChange: (recipients: string[]) => void;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function RecipientListEditor({ recipients, onChange }: RecipientListEditorProps) {
  const [draft, setDraft] = useState('');
  const [error, setError] = useState<string | null>(null);

  function addRecipient() {
    const email = draft.trim();
    if (!email) return;
    if (!EMAIL_PATTERN.test(email)) {
      setError('Enter a valid email address.');
      return;
    }
    if (recipients.includes(email)) {
      setError('That recipient is already on the list.');
      return;
    }
    onChange([...recipients, email]);
    setDraft('');
    setError(null);
  }

  function removeRecipient(email: string) {
    onChange(recipients.filter((r) => r !== email));
  }

  return (
    <div>
      <div className="flex gap-2">
        <TextInput
          value={draft}
          onValueChange={(value) => {
            setDraft(value);
            setError(null);
          }}
          placeholder="name@company.com"
          error={Boolean(error)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              addRecipient();
            }
          }}
        />
        <Button variant="secondary" onClick={addRecipient}>
          Add
        </Button>
      </div>
      {error && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{error}</p>}

      {recipients.length === 0 ? (
        <p className="mt-3 text-xs text-gray-400 dark:text-dark-tremor-content-subtle">
          No recipients added yet — this schedule won't send anything until at least one is added.
        </p>
      ) : (
        <div className="mt-3 flex flex-wrap gap-2">
          {recipients.map((email) => (
            <Badge key={email} color="gray">
              <span className="inline-flex items-center gap-1.5">
                {email}
                <button
                  type="button"
                  onClick={() => removeRecipient(email)}
                  aria-label={`Remove ${email}`}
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
  );
}
