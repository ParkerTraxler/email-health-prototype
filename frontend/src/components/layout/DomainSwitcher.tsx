import { Select, SelectItem } from '@tremor/react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { useDomains } from '../../hooks/useEmailHealthQueries';

/** Lets the user switch domains while staying on the same section of the app. */
export function DomainSwitcher() {
  const { domainId } = useParams();
  const { data: domains } = useDomains();
  const navigate = useNavigate();
  const location = useLocation();

  if (!domains) return null;

  function handleChange(nextDomainId: string) {
    if (!domainId) {
      navigate(`/domains/${nextDomainId}`);
      return;
    }
    navigate(location.pathname.replace(domainId, nextDomainId));
  }

  return (
    <Select
      value={domainId}
      onValueChange={handleChange}
      className="w-full"
      enableClear={false}
    >
      {domains.map((domain) => (
        <SelectItem key={domain.id} value={domain.id}>
          {domain.name}
        </SelectItem>
      ))}
    </Select>
  );
}
