import { Group, Paper, SimpleGrid, Skeleton, Text, ThemeIcon, UnstyledButton } from "@mantine/core";
import {
  IconAlertTriangle,
  IconCalendarEvent,
  IconTrophy,
  IconUserQuestion,
  IconUsers,
  IconSparkles,
} from "@tabler/icons-react";
import { ContactStats } from "../../../lib/services/contact/types";
import { STAGES } from "../pipeline";
import { LeadStage } from "../types";

interface StatCardProps {
  label: string;
  value: string | number;
  hint: string;
  icon: React.ReactNode;
  color: string;
  active?: boolean;
  onClick?: () => void;
}

const StatCard = ({ label, value, hint, icon, color, active, onClick }: StatCardProps) => {
  const body = (
    <Paper
      radius="lg"
      p="md"
      withBorder
      className={`h-full transition-all ${onClick ? "hover:shadow-md hover:-translate-y-0.5" : ""}`}
      style={active ? { borderColor: `var(--mantine-color-${color}-5)`, boxShadow: `0 0 0 1px var(--mantine-color-${color}-5)` } : undefined}
    >
      <Group justify="space-between" align="flex-start" wrap="nowrap">
        <div>
          <Text fz="sm" fw={600} c="dimmed" style={{ whiteSpace: "nowrap" }}>{label}</Text>
          <Text fz={28} fw={700} lh={1.2} mt={6} c="dark.8">{value}</Text>
        </div>
        <ThemeIcon variant="light" color={color} size={36} radius="md">{icon}</ThemeIcon>
      </Group>
      <Text fz="xs" c="dimmed" mt={8} lineClamp={1}>{hint}</Text>
    </Paper>
  );
  return onClick ? <UnstyledButton onClick={onClick} className="block h-full w-full text-left">{body}</UnstyledButton> : body;
};

interface OverviewProps {
  stats: ContactStats | null | undefined;
  loading: boolean;
  isAdmin: boolean;
  followUpActive: boolean;
  unassignedActive: boolean;
  onFollowUpClick: () => void;
  onUnassignedClick: () => void;
  onAppointmentsClick: () => void;
}

export const StatCards = ({ stats, loading, isAdmin, followUpActive, unassignedActive, onFollowUpClick, onUnassignedClick, onAppointmentsClick }: OverviewProps) => {
  if (loading && !stats) {
    return (
      <SimpleGrid cols={{ base: 2, md: 3, xl: isAdmin ? 6 : 5 }} spacing="md">
        {Array.from({ length: isAdmin ? 6 : 5 }).map((_, i) => <Skeleton key={i} h={112} radius="lg" />)}
      </SimpleGrid>
    );
  }
  const s = stats ?? { total: 0, by_stage: {} as Record<LeadStage, number>, new_this_week: 0, follow_ups_due: 0, upcoming_appointments: 0, unassigned: 0, conversion_rate: 0 };
  return (
    <SimpleGrid cols={{ base: 2, md: 3, xl: isAdmin ? 6 : 5 }} spacing="md">
      <StatCard label="Total leads" value={s.total} hint="Saved at least one design" icon={<IconUsers size={20} />} color="brand" />
      <StatCard label="New this week" value={s.new_this_week} hint="Last 7 days" icon={<IconSparkles size={20} />} color="blue" />
      <StatCard
        label="Follow-ups due"
        value={s.follow_ups_due}
        hint={followUpActive ? "Filtered · click to clear" : "Click to see who to call"}
        icon={<IconAlertTriangle size={20} />}
        color="red"
        active={followUpActive}
        onClick={onFollowUpClick}
      />
      <StatCard
        label="Showroom visits"
        value={s.upcoming_appointments}
        hint="Booked in the next 7 days"
        icon={<IconCalendarEvent size={20} />}
        color="orange"
        onClick={onAppointmentsClick}
      />
      <StatCard
        label="Conversion"
        value={`${(s.conversion_rate * 100).toFixed(s.conversion_rate > 0 && s.conversion_rate < 0.1 ? 1 : 0)}%`}
        hint={`${s.by_stage?.won ?? 0} purchased`}
        icon={<IconTrophy size={20} />}
        color="green"
      />
      {isAdmin && (
        <StatCard
          label="Unassigned"
          value={s.unassigned}
          hint={unassignedActive ? "Filtered · click to clear" : "No salesperson yet"}
          icon={<IconUserQuestion size={20} />}
          color="grape"
          active={unassignedActive}
          onClick={onUnassignedClick}
        />
      )}
    </SimpleGrid>
  );
};

interface PipelineProps {
  stats: ContactStats | null | undefined;
  value: string;
  onChange: (stage: string) => void;
}

/** Stage tabs that double as a funnel: each tab shows its count and share. */
export const PipelineTabs = ({ stats, value, onChange }: PipelineProps) => {
  const total = stats?.total ?? 0;
  const tabs = [{ key: "", label: "All leads", color: "brand", count: total }, ...STAGES.map((s) => ({ key: s.key, label: s.label, color: s.color, count: stats?.by_stage?.[s.key] ?? 0 }))];
  return (
    <Paper radius="lg" withBorder p={6}>
      <div className="grid grid-cols-3 gap-1 md:grid-cols-6">
        {tabs.map((tab) => {
          const active = value === tab.key;
          const share = total > 0 ? Math.round((tab.count / total) * 100) : 0;
          return (
            <UnstyledButton
              key={tab.key || "all"}
              onClick={() => onChange(tab.key)}
              className="rounded-xl px-3 py-2.5 transition-colors"
              style={{ background: active ? `var(--mantine-color-${tab.color}-light)` : undefined }}
            >
              <Group gap={8} wrap="nowrap">
                <span className="inline-block h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: `var(--mantine-color-${tab.color}-6)` }} />
                <Text fz="sm" fw={active ? 700 : 500} c={active ? `${tab.color}.8` : "dark.6"} truncate>{tab.label}</Text>
              </Group>
              <Group gap={6} mt={4} align="baseline" wrap="nowrap">
                <Text fz="lg" fw={700} c="dark.8">{tab.count}</Text>
                {tab.key && <Text fz="xs" c="dimmed">{share}%</Text>}
              </Group>
              <div className="mt-2 h-1 overflow-hidden rounded-full" style={{ background: "var(--mantine-color-gray-1)" }}>
                <div className="h-full rounded-full" style={{ width: `${tab.key ? share : 100}%`, background: `var(--mantine-color-${tab.color}-5)` }} />
              </div>
            </UnstyledButton>
          );
        })}
      </div>
    </Paper>
  );
};
