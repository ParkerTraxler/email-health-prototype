import { Accordion, AccordionBody, AccordionHeader, AccordionList, Card, Flex, Text, Title } from '@tremor/react';
import type { HealthCheckGroup } from '../../types/healthCheck';
import { StatusBadge } from '../common/StatusBadge';
import { InfoTooltip } from '../common/InfoTooltip';

interface HealthCheckGroupCardProps {
  group: HealthCheckGroup;
}

export function HealthCheckGroupCard({ group }: HealthCheckGroupCardProps) {
  return (
    <Card>
      <Title>{group.label}</Title>
      <Text className="mt-1">{group.description}</Text>
      <AccordionList className="mt-4">
        {group.items.map((item) => (
          <Accordion key={item.id}>
            <AccordionHeader>
              <Flex justifyContent="between" alignItems="center" className="pr-2">
                <span className="inline-flex items-center text-sm font-medium text-gray-800 dark:text-dark-tremor-content-strong">
                  {item.label}
                  <InfoTooltip text={item.whatIsThis} />
                </span>
                <StatusBadge status={item.status} />
              </Flex>
            </AccordionHeader>
            <AccordionBody>
              <Text className="mb-2 text-gray-600 dark:text-dark-tremor-content">{item.summary}</Text>
              <ul className="list-inside list-disc space-y-1 text-xs text-gray-500 dark:text-dark-tremor-content-subtle">
                {item.technicalDetail.map((line, i) => (
                  <li key={i} className="font-mono">
                    {line}
                  </li>
                ))}
              </ul>
            </AccordionBody>
          </Accordion>
        ))}
      </AccordionList>
    </Card>
  );
}
