import {
  ActionIcon,
  Anchor,
  Checkbox,
  Group,
  Pagination,
  Paper,
  Select,
  Skeleton,
  Stack,
  Table,
  Text,
  ThemeIcon,
  Tooltip,
} from "@mantine/core";
import { IconBrandWhatsapp, IconExternalLink, IconInbox, IconPhone } from "@tabler/icons-react";
import { IContact } from "../types";
import { BUYING_PHASE } from "../../../types/constants";
import { formatShortDate, stageOf, toNumber, whatsappLink } from "../pipeline";
import { LeadIdentity, NextStepLabel, SalespersonLabel, StageBadge } from "./bits";

interface LeadTableProps {
  contacts: IContact[];
  loading: boolean;
  isAdmin: boolean;
  selection: number[];
  onSelectionChange: (ids: number[]) => void;
  onOpen: (contact: IContact) => void;
  page: number;
  totalPages: number;
  limit: number;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;
}

const stop = (e: React.MouseEvent) => e.stopPropagation();

export const LeadTable = ({ contacts, loading, isAdmin, selection, onSelectionChange, onOpen, page, totalPages, limit, onPageChange, onLimitChange }: LeadTableProps) => {
  const allSelected = contacts.length > 0 && contacts.every((c) => selection.includes(c.id));
  const someSelected = contacts.some((c) => selection.includes(c.id));

  const toggleAll = () =>
    onSelectionChange(allSelected ? selection.filter((id) => !contacts.some((c) => c.id === id)) : Array.from(new Set([...selection, ...contacts.map((c) => c.id)])));
  const toggle = (id: number) => onSelectionChange(selection.includes(id) ? selection.filter((x) => x !== id) : [...selection, id]);

  const columns = isAdmin ? 8 : 6;

  return (
    <Paper radius="lg" withBorder className="overflow-hidden">
      <Table.ScrollContainer minWidth={980}>
        <Table verticalSpacing="sm" horizontalSpacing="sm" highlightOnHover className="text-sm">
          <Table.Thead className="bg-gray-50">
            <Table.Tr>
              {isAdmin && (
                <Table.Th w={44}>
                  <Checkbox size="xs" checked={allSelected} indeterminate={someSelected && !allSelected} onChange={toggleAll} aria-label="Select all" />
                </Table.Th>
              )}
              <Table.Th><Text fz="xs" fw={600} c="dimmed" tt="uppercase">Lead</Text></Table.Th>
              <Table.Th><Text fz="xs" fw={600} c="dimmed" tt="uppercase">Stage</Text></Table.Th>
              <Table.Th><Text fz="xs" fw={600} c="dimmed" tt="uppercase">Next step</Text></Table.Th>
              <Table.Th><Text fz="xs" fw={600} c="dimmed" tt="uppercase">Buying phase</Text></Table.Th>
              <Table.Th><Text fz="xs" fw={600} c="dimmed" tt="uppercase">Designs</Text></Table.Th>
              {isAdmin && <Table.Th><Text fz="xs" fw={600} c="dimmed" tt="uppercase">Salesperson</Text></Table.Th>}
              <Table.Th w={80} />
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {loading && contacts.length === 0 &&
              Array.from({ length: 6 }).map((_, i) => (
                <Table.Tr key={i}>
                  <Table.Td colSpan={columns}><Skeleton h={34} radius="md" /></Table.Td>
                </Table.Tr>
              ))}

            {!loading && contacts.length === 0 && (
              <Table.Tr>
                <Table.Td colSpan={columns}>
                  <Stack align="center" gap={6} py={48}>
                    <ThemeIcon variant="light" color="gray" size={48} radius="xl"><IconInbox size={26} /></ThemeIcon>
                    <Text fw={600}>No leads match these filters</Text>
                    <Text fz="sm" c="dimmed">Try clearing the search or picking another stage.</Text>
                  </Stack>
                </Table.Td>
              </Table.Tr>
            )}

            {contacts.map((c) => {
              const selected = selection.includes(c.id);
              const latest = c.configuration_sessions?.[0];
              const phase = c.customer_buying_phase !== null && c.customer_buying_phase !== undefined ? BUYING_PHASE[Number(c.customer_buying_phase)] : null;
              return (
                <Table.Tr
                  key={c.id}
                  onClick={() => onOpen(c)}
                  className="cursor-pointer"
                  bg={selected ? "var(--mantine-color-brand-light)" : undefined}
                >
                  {isAdmin && (
                    <Table.Td onClick={stop}>
                      <Checkbox size="xs" checked={selected} onChange={() => toggle(c.id)} aria-label={`Select ${c.name}`} />
                    </Table.Td>
                  )}
                  <Table.Td maw={260}><LeadIdentity contact={c} /></Table.Td>
                  <Table.Td miw={120}>
                    <StageBadge stage={stageOf(c)} />
                    {toNumber(c.created_at) > 0 && (
                      <Text fz={11} c="dimmed" mt={4} style={{ whiteSpace: "nowrap" }}>Added {formatShortDate(toNumber(c.created_at))}</Text>
                    )}
                  </Table.Td>
                  <Table.Td><NextStepLabel contact={c} /></Table.Td>
                  <Table.Td>
                    {phase ? <Text fz="sm" style={{ whiteSpace: "nowrap" }}>{phase}</Text> : <Text fz="sm" c="dimmed">Not set</Text>}
                  </Table.Td>
                  <Table.Td onClick={stop}>
                    {latest?.session_link ? (
                      <Group gap={6} wrap="nowrap">
                        <Anchor href={latest.session_link} target="_blank" rel="noopener noreferrer" fz="sm" fw={500}>
                          <Group gap={4} wrap="nowrap"><IconExternalLink size={14} />Latest</Group>
                        </Anchor>
                        {c.configuration_sessions.length > 1 && (
                          <Text fz="xs" c="dimmed" style={{ whiteSpace: "nowrap" }}>+{c.configuration_sessions.length - 1} more</Text>
                        )}
                      </Group>
                    ) : (
                      <Text fz="sm" c="dimmed">—</Text>
                    )}
                  </Table.Td>
                  {isAdmin && <Table.Td maw={200}><SalespersonLabel contact={c} /></Table.Td>}
                  <Table.Td onClick={stop}>
                    <Group gap={4} justify="flex-end" wrap="nowrap">
                      <Tooltip label="WhatsApp" withArrow>
                        <ActionIcon component="a" href={whatsappLink(c.phone)} target="_blank" rel="noopener noreferrer" variant="subtle" color="green" aria-label={`WhatsApp ${c.name}`}>
                          <IconBrandWhatsapp size={18} />
                        </ActionIcon>
                      </Tooltip>
                      <Tooltip label={c.phone} withArrow>
                        <ActionIcon component="a" href={`tel:${c.phone}`} variant="subtle" color="gray" aria-label={`Call ${c.name}`}>
                          <IconPhone size={18} />
                        </ActionIcon>
                      </Tooltip>
                    </Group>
                  </Table.Td>
                </Table.Tr>
              );
            })}
          </Table.Tbody>
        </Table>
      </Table.ScrollContainer>

      <Group justify="space-between" px="md" py="sm" className="border-t border-gray-200">
        <Group gap="xs">
          <Text fz="sm" c="dimmed">Rows per page</Text>
          <Select
            w={80}
            size="xs"
            radius="md"
            data={["10", "25", "50", "100"]}
            value={String(limit)}
            onChange={(v) => onLimitChange(Number(v || 10))}
            allowDeselect={false}
            aria-label="Rows per page"
          />
        </Group>
        <Pagination size="sm" radius="md" total={Math.max(totalPages, 1)} value={page} onChange={onPageChange} />
      </Group>
    </Paper>
  );
};
