import { useState } from "react";
import { Avatar, Badge, Group, Paper, ScrollArea, Skeleton, Stack, Text, Tooltip } from "@mantine/core";
import { IconPalette } from "@tabler/icons-react";
import { IContact, LeadStage } from "../types";
import { BUYING_PHASE } from "../../../types/constants";
import { STAGES, avatarColor, initials, stageOf } from "../pipeline";
import { LeadAvatar, NextStepLabel } from "./bits";

interface LeadBoardProps {
  contacts: IContact[];
  loading: boolean;
  total: number;
  onOpen: (contact: IContact) => void;
  onMove: (contact: IContact, stage: LeadStage) => void;
}

const LeadCard = ({ contact, onOpen }: { contact: IContact; onOpen: () => void }) => {
  const phase = contact.customer_buying_phase !== null && contact.customer_buying_phase !== undefined ? BUYING_PHASE[Number(contact.customer_buying_phase)] : null;
  const designs = contact.configuration_sessions?.length ?? 0;
  const owner = contact.sales_person?.name || contact.sales_person?.email;
  return (
    <Paper
      radius="md"
      p="sm"
      withBorder
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData("text/plain", String(contact.id));
        e.dataTransfer.effectAllowed = "move";
      }}
      onClick={onOpen}
      className="cursor-grab bg-white transition-shadow hover:shadow-md active:cursor-grabbing"
    >
      <Group gap="sm" wrap="nowrap" align="flex-start">
        <LeadAvatar name={contact.name} size={32} />
        <div className="min-w-0 flex-1">
          <Text fz="sm" fw={600} truncate>{contact.name}</Text>
          <Text fz="xs" c="dimmed" truncate>{phase ?? contact.email}</Text>
        </div>
      </Group>
      <div className="mt-2.5"><NextStepLabel contact={contact} /></div>
      <Group justify="space-between" mt={10} wrap="nowrap">
        <Badge size="sm" variant="light" color="gray" radius="sm" leftSection={<IconPalette size={12} />} tt="none">
          {designs} design{designs === 1 ? "" : "s"}
        </Badge>
        {owner ? (
          <Tooltip label={owner} withArrow>
            <Avatar size={22} radius="xl" color={avatarColor(contact.sales_person?.name || "")} variant="filled">
              <Text fz={9} fw={700}>{initials(owner)}</Text>
            </Avatar>
          </Tooltip>
        ) : (
          <Text fz="xs" c="dimmed">Unassigned</Text>
        )}
      </Group>
    </Paper>
  );
};

export const LeadBoard = ({ contacts, loading, total, onOpen, onMove }: LeadBoardProps) => {
  const [over, setOver] = useState<LeadStage | null>(null);
  const byStage = (stage: LeadStage) => contacts.filter((c) => stageOf(c) === stage);

  return (
    <Stack gap="xs">
      {total > contacts.length && (
        <Text fz="xs" c="dimmed">Showing the {contacts.length} most recent of {total} leads. Use search or filters to narrow the board.</Text>
      )}
      <ScrollArea type="auto" offsetScrollbars>
        <div className="grid min-w-[1100px] grid-cols-5 gap-3 pb-2">
          {STAGES.map((stage) => {
            const items = byStage(stage.key);
            const isOver = over === stage.key;
            return (
              <div
                key={stage.key}
                onDragOver={(e) => {
                  e.preventDefault();
                  setOver(stage.key);
                }}
                onDragLeave={() => setOver((o) => (o === stage.key ? null : o))}
                onDrop={(e) => {
                  e.preventDefault();
                  setOver(null);
                  const id = Number(e.dataTransfer.getData("text/plain"));
                  const contact = contacts.find((c) => c.id === id);
                  if (contact && stageOf(contact) !== stage.key) onMove(contact, stage.key);
                }}
                className="flex min-h-[520px] flex-col rounded-xl p-2 transition-colors"
                style={{
                  background: isOver ? `var(--mantine-color-${stage.color}-light)` : "var(--mantine-color-gray-0)",
                  outline: isOver ? `2px dashed var(--mantine-color-${stage.color}-4)` : "1px solid var(--mantine-color-gray-2)",
                }}
              >
                <Group justify="space-between" px={6} py={6} mb={4}>
                  <Group gap={8}>
                    <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: `var(--mantine-color-${stage.color}-6)` }} />
                    <Text fz="sm" fw={700}>{stage.label}</Text>
                  </Group>
                  <Badge size="sm" variant="light" color={stage.color} radius="sm">{items.length}</Badge>
                </Group>
                <Stack gap={8}>
                  {loading && contacts.length === 0
                    ? Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} h={108} radius="md" />)
                    : items.map((c) => <LeadCard key={c.id} contact={c} onOpen={() => onOpen(c)} />)}
                  {!loading && items.length === 0 && (
                    <Text fz="xs" c="dimmed" ta="center" py="lg">Drop a lead here</Text>
                  )}
                </Stack>
              </div>
            );
          })}
        </div>
      </ScrollArea>
    </Stack>
  );
};
