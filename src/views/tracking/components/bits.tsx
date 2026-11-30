import { Avatar, Badge, Group, Text, Tooltip } from "@mantine/core";
import { IconAlertCircle, IconCalendarEvent, IconCircleCheck, IconPhoneCall, IconClock } from "@tabler/icons-react";
import { IContact, LeadStage } from "../types";
import { STAGE_BY_KEY, avatarColor, initials, nextStep } from "../pipeline";

export const StageBadge = ({ stage, size = "sm" }: { stage: LeadStage; size?: "xs" | "sm" | "md" }) => {
  const meta = STAGE_BY_KEY[stage];
  return (
    <Tooltip label={meta.hint} withArrow openDelay={300}>
      <Badge color={meta.color} variant="light" size={size} radius="sm" tt="none" style={{ flexShrink: 0, overflow: "visible" }} miw="fit-content">
        {meta.label}
      </Badge>
    </Tooltip>
  );
};

export const LeadAvatar = ({ name, size = 36 }: { name: string; size?: number }) => (
  <Avatar size={size} radius="xl" color={avatarColor(name)} variant="light">
    <Text fw={700} fz={size * 0.36}>{initials(name)}</Text>
  </Avatar>
);

export const LeadIdentity = ({ contact, withEmail = true }: { contact: IContact; withEmail?: boolean }) => (
  <Group gap="sm" wrap="nowrap">
    <LeadAvatar name={contact.name} />
    <div className="min-w-0">
      <Text fz="sm" fw={600} c="dark.8" truncate>{contact.name}</Text>
      {withEmail && <Text fz="xs" c="dimmed" truncate>{contact.email}</Text>}
    </div>
  </Group>
);

const STEP_ICON = {
  red: IconAlertCircle,
  orange: IconAlertCircle,
  teal: IconCalendarEvent,
  green: IconCircleCheck,
  blue: IconPhoneCall,
  gray: IconClock,
};

export const NextStepLabel = ({ contact }: { contact: IContact }) => {
  const step = nextStep(contact);
  const Icon = STEP_ICON[step.tone];
  return (
    <Group gap={6} wrap="nowrap">
      <Icon size={15} color={`var(--mantine-color-${step.tone}-6)`} stroke={2} />
      <Text fz="sm" c={step.tone === "gray" ? "dimmed" : `${step.tone}.7`} fw={step.tone === "red" ? 600 : 500} style={{ whiteSpace: "nowrap" }}>
        {step.label}
      </Text>
    </Group>
  );
};

export const SalespersonLabel = ({ contact }: { contact: IContact }) =>
  contact.sales_person?.name || contact.sales_person?.email ? (
    <Group gap={8} wrap="nowrap">
      <Avatar size={24} radius="xl" color={avatarColor(contact.sales_person?.name || "")} variant="filled">
        <Text fz={10} fw={700}>{initials(contact.sales_person?.name || contact.sales_person?.email || "")}</Text>
      </Avatar>
      <Text fz="sm" truncate>{contact.sales_person?.name || contact.sales_person?.email}</Text>
    </Group>
  ) : (
    <Badge variant="outline" color="gray" radius="sm" size="sm" tt="none">Unassigned</Badge>
  );

