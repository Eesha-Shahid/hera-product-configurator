import { useEffect, useMemo, useState } from "react";
import {
  Anchor,
  Button,
  CloseButton,
  CopyButton,
  Divider,
  Drawer,
  Group,
  Paper,
  Select,
  Stack,
  Switch,
  Text,
  Textarea,
  ThemeIcon,
  Timeline,
  Tooltip,
} from "@mantine/core";
import { DatePickerInput } from "@mantine/dates";
import {
  IconBrandWhatsapp,
  IconCalendarEvent,
  IconCheck,
  IconCopy,
  IconExternalLink,
  IconMail,
  IconPalette,
  IconPhone,
  IconPhoneCall,
  IconPlus,
} from "@tabler/icons-react";
import { IContact } from "../types";
import { BuyingPhase } from "../../../types";
import { LeadUpdate } from "../../../lib/services/contact/types";
import { formatShortDate, isTrue, relativeDays, stageOf, toNumber, whatsappLink } from "../pipeline";
import { LeadAvatar, NextStepLabel, StageBadge } from "./bits";

interface FormState {
  customer_buying_phase: string | null;
  key_collection_date: Date | null;
  interested_products: string;
  followed_up_date_1: Date | null;
  followed_up_date_2: Date | null;
  followed_up_date_3: Date | null;
  next_showroom_appointment_date: Date | null;
  visited_showroom: boolean;
  purchased: boolean;
  sales_person: string | null;
  notes: string;
}

const toDate = (v: unknown) => (toNumber(v) > 0 ? new Date(toNumber(v) * 1000) : null);
const toSeconds = (d: Date | null) => (d ? Math.floor(d.getTime() / 1000) : 0);

const fromContact = (c: IContact): FormState => ({
  customer_buying_phase: c.customer_buying_phase !== null && c.customer_buying_phase !== undefined ? String(c.customer_buying_phase) : null,
  key_collection_date: toDate(c.key_collection_date),
  interested_products: c.interested_products ?? "",
  followed_up_date_1: toDate(c.followed_up_date_1),
  followed_up_date_2: toDate(c.followed_up_date_2),
  followed_up_date_3: toDate(c.followed_up_date_3),
  next_showroom_appointment_date: toDate(c.next_showroom_appointment_date),
  visited_showroom: isTrue(c.visited_showroom),
  purchased: isTrue(c.purchased),
  sales_person: c.sales_person?.email ?? null,
  notes: c.notes ?? "",
});

const DATE_FIELDS = ["key_collection_date", "followed_up_date_1", "followed_up_date_2", "followed_up_date_3", "next_showroom_appointment_date"] as const;

/** Only the fields that changed, in the shape the API expects. */
const diff = (id: number, before: FormState, after: FormState): LeadUpdate => {
  const out: LeadUpdate = { id };
  for (const key of DATE_FIELDS) {
    if (toSeconds(before[key]) !== toSeconds(after[key])) out[key] = toSeconds(after[key]);
  }
  if (before.customer_buying_phase !== after.customer_buying_phase && after.customer_buying_phase !== null) {
    out.customer_buying_phase = Number(after.customer_buying_phase);
  }
  if (before.interested_products !== after.interested_products) out.interested_products = after.interested_products;
  if (before.notes !== after.notes) out.notes = after.notes;
  if (before.visited_showroom !== after.visited_showroom) out.visited_showroom = after.visited_showroom;
  if (before.purchased !== after.purchased) out.purchased = after.purchased;
  if (before.sales_person !== after.sales_person && after.sales_person) out.sales_person = { email: after.sales_person };
  return out;
};

const validate = (f: FormState): string | null => {
  const [a, b, c] = [f.followed_up_date_1, f.followed_up_date_2, f.followed_up_date_3].map(toSeconds);
  if (b && !a) return "Log follow-up 1 before follow-up 2.";
  if (c && !b) return "Log follow-up 2 before follow-up 3.";
  if (a && b && b < a) return "Follow-up 2 can't be earlier than follow-up 1.";
  if (b && c && c < b) return "Follow-up 3 can't be earlier than follow-up 2.";
  return null;
};

const Section = ({ title, icon, children, aside }: { title: string; icon: React.ReactNode; children: React.ReactNode; aside?: React.ReactNode }) => (
  <Stack gap="sm">
    <Group justify="space-between">
      <Group gap={8}>
        <ThemeIcon variant="light" size={26} radius="md">{icon}</ThemeIcon>
        <Text fw={700} fz="sm">{title}</Text>
      </Group>
      {aside}
    </Group>
    {children}
  </Stack>
);

interface LeadDrawerProps {
  contact: IContact | null;
  opened: boolean;
  onClose: () => void;
  isAdmin: boolean;
  salespeople: { value: string; label: string }[];
  saving: boolean;
  onSave: (update: LeadUpdate) => Promise<void>;
  focusAppointment?: boolean;
}

export const LeadDrawer = ({ contact, opened, onClose, isAdmin, salespeople, saving, onSave, focusAppointment }: LeadDrawerProps) => {
  const initial = useMemo(() => (contact ? fromContact(contact) : null), [contact]);
  const [form, setForm] = useState<FormState | null>(initial);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setForm(initial);
    setError(null);
  }, [initial]);

  if (!contact || !form || !initial) return <Drawer opened={opened} onClose={onClose} position="right" size={560} />;

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((f) => (f ? { ...f, [key]: value } : f));
    setError(null);
  };

  const update = diff(contact.id, initial, form);
  const dirty = Object.keys(update).length > 1;

  const followUps = [form.followed_up_date_1, form.followed_up_date_2, form.followed_up_date_3];
  const logged = followUps.filter(Boolean).length;

  const logFollowUpToday = () => {
    const key = (["followed_up_date_1", "followed_up_date_2", "followed_up_date_3"] as const)[logged];
    if (key) set(key, new Date());
  };

  const save = async () => {
    const problem = validate(form);
    if (problem) {
      setError(problem);
      return;
    }
    await onSave(update);
  };

  const preview: IContact = {
    ...contact,
    stage: undefined,
    follow_up_due: undefined,
    followed_up_date_1: String(toSeconds(form.followed_up_date_1)),
    followed_up_date_2: String(toSeconds(form.followed_up_date_2)),
    followed_up_date_3: String(toSeconds(form.followed_up_date_3)),
    next_showroom_appointment_date: String(toSeconds(form.next_showroom_appointment_date)),
    visited_showroom: String(form.visited_showroom),
    purchased: String(form.purchased),
  };

  return (
    <Drawer
      opened={opened}
      onClose={onClose}
      position="right"
      size={560}
      padding={0}
      withCloseButton={false}
      overlayProps={{ backgroundOpacity: 0.25, blur: 2 }}
    >
      <div className="flex h-screen flex-col">
        {/* Header */}
        <div className="border-b border-gray-200 bg-gradient-to-br from-[#e0f7f6] to-white px-6 pb-5 pt-6">
          <Group justify="space-between" align="flex-start" wrap="nowrap">
            <Group gap="md" wrap="nowrap">
              <LeadAvatar name={contact.name} size={52} />
              <div className="min-w-0">
                <Text fz="xl" fw={700} c="dark.8" truncate>{contact.name}</Text>
                <Group gap={8} mt={4}>
                  <StageBadge stage={stageOf(preview)} />
                  {toNumber(contact.created_at) > 0 && (
                    <Text fz="xs" c="dimmed">Lead since {formatShortDate(toNumber(contact.created_at))}</Text>
                  )}
                </Group>
              </div>
            </Group>
            <CloseButton size="lg" onClick={onClose} aria-label="Close lead details" />
          </Group>

          <Group gap="xs" mt="md">
            <Button component="a" href={whatsappLink(contact.phone)} target="_blank" rel="noopener noreferrer" size="xs" radius="md" color="green" leftSection={<IconBrandWhatsapp size={16} />}>
              WhatsApp
            </Button>
            <Button component="a" href={`tel:${contact.phone}`} size="xs" radius="md" variant="default" leftSection={<IconPhone size={16} />}>
              Call
            </Button>
            <Button component="a" href={`mailto:${contact.email}`} size="xs" radius="md" variant="default" leftSection={<IconMail size={16} />}>
              Email
            </Button>
          </Group>

          <Paper mt="md" radius="md" p="sm" withBorder>
            <Group justify="space-between" wrap="nowrap">
              <div className="min-w-0">
                <Text fz="xs" c="dimmed">Phone</Text>
                <Text fz="sm" fw={500}>{contact.phone}</Text>
              </div>
              <div className="min-w-0">
                <Text fz="xs" c="dimmed">Email</Text>
                <Text fz="sm" fw={500} truncate>{contact.email}</Text>
              </div>
              <CopyButton value={`${contact.name}\n${contact.phone}\n${contact.email}`}>
                {({ copied, copy }) => (
                  <Tooltip label={copied ? "Copied" : "Copy contact"} withArrow>
                    <Button variant="subtle" size="xs" color={copied ? "teal" : "gray"} onClick={copy} px={8}>
                      {copied ? <IconCheck size={16} /> : <IconCopy size={16} />}
                    </Button>
                  </Tooltip>
                )}
              </CopyButton>
            </Group>
            <Divider my="xs" />
            <Group gap={6}>
              <Text fz="xs" c="dimmed">Next step:</Text>
              <NextStepLabel contact={preview} />
            </Group>
          </Paper>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          <Stack gap="xl">
            <Section title={`Saved designs (${contact.configuration_sessions?.length ?? 0})`} icon={<IconPalette size={16} />}>
              <Stack gap={6}>
                {(contact.configuration_sessions ?? []).map((s, i) => (
                  <Paper key={s.id ?? i} withBorder radius="md" px="sm" py={8}>
                    <Group justify="space-between" wrap="nowrap">
                      <div>
                        <Text fz="sm" fw={500}>{i === 0 ? "Latest design" : `Design ${contact.configuration_sessions.length - i}`}</Text>
                        <Text fz="xs" c="dimmed">Saved {formatShortDate(toNumber(s.created_at))} · {relativeDays(toNumber(s.created_at))}</Text>
                      </div>
                      <Anchor href={s.session_link} target="_blank" rel="noopener noreferrer" fz="sm" fw={600}>
                        <Group gap={4} wrap="nowrap">Open in 3D <IconExternalLink size={14} /></Group>
                      </Anchor>
                    </Group>
                  </Paper>
                ))}
                {(contact.configuration_sessions ?? []).length === 0 && <Text fz="sm" c="dimmed">No saved designs.</Text>}
              </Stack>
            </Section>

            <Section title="Qualification" icon={<IconCheck size={16} />}>
              <Group grow align="flex-start">
                <Select
                  label="Buying phase"
                  placeholder="Pick one"
                  data={Object.values(BuyingPhase).map((label, i) => ({ value: String(i), label }))}
                  value={form.customer_buying_phase}
                  onChange={(v) => set("customer_buying_phase", v)}
                  radius="md"
                />
                <DatePickerInput
                  label="Key collection date"
                  placeholder="Not set"
                  clearable
                  value={form.key_collection_date}
                  onChange={(d) => set("key_collection_date", d)}
                  radius="md"
                  valueFormat="D MMM YYYY"
                />
              </Group>
              <Textarea
                label="Interested products"
                placeholder="e.g. 80cm vanity in walnut, matte black tap"
                autosize
                minRows={2}
                value={form.interested_products}
                onChange={(e) => set("interested_products", e.currentTarget.value)}
                radius="md"
              />
            </Section>

            <Section
              title={`Follow-ups (${logged}/3)`}
              icon={<IconPhoneCall size={16} />}
              aside={logged < 3 && (
                <Button size="xs" variant="light" radius="md" leftSection={<IconPlus size={14} />} onClick={logFollowUpToday}>
                  Log follow-up today
                </Button>
              )}
            >
              <Timeline active={logged - 1} bulletSize={22} lineWidth={2} color="brand">
                {(["followed_up_date_1", "followed_up_date_2", "followed_up_date_3"] as const).map((key, i) => (
                  <Timeline.Item key={key} bullet={<Text fz={11} fw={700}>{i + 1}</Text>} title={<Text fz="sm" fw={600}>Follow-up {i + 1}</Text>}>
                    <DatePickerInput
                      mt={6}
                      maw={240}
                      size="xs"
                      radius="md"
                      placeholder={i > logged ? "Log the previous one first" : "Not logged yet"}
                      clearable
                      disabled={i > logged}
                      value={form[key]}
                      onChange={(d) => set(key, d)}
                      valueFormat="ddd, D MMM YYYY"
                    />
                  </Timeline.Item>
                ))}
              </Timeline>
            </Section>

            <Section title="Showroom" icon={<IconCalendarEvent size={16} />}>
              <DatePickerInput
                label="Next appointment"
                description="Leads who book through WhatsApp are tagged in Respond.io automatically"
                placeholder="No appointment booked"
                clearable
                value={form.next_showroom_appointment_date}
                onChange={(d) => set("next_showroom_appointment_date", d)}
                radius="md"
                valueFormat="ddd, D MMM YYYY"
                data-autofocus={focusAppointment ? true : undefined}
              />
              <Paper withBorder radius="md" p="sm">
                <Stack gap="sm">
                  <Switch label="Visited the showroom" checked={form.visited_showroom} onChange={(e) => set("visited_showroom", e.currentTarget.checked)} color="teal" />
                  <Switch label="Purchased" description="Marks the lead as won" checked={form.purchased} onChange={(e) => set("purchased", e.currentTarget.checked)} color="green" />
                </Stack>
              </Paper>
            </Section>

            {isAdmin && (
              <Section title="Assignment" icon={<IconPhone size={16} />}>
                <Select
                  label="Salesperson"
                  placeholder="Unassigned"
                  searchable
                  data={salespeople}
                  value={form.sales_person}
                  onChange={(v) => set("sales_person", v)}
                  radius="md"
                  allowDeselect={false}
                />
              </Section>
            )}

            <Section title="Notes" icon={<IconMail size={16} />}>
              <Textarea
                placeholder="What did they say? Budget, timeline, objections…"
                autosize
                minRows={4}
                value={form.notes}
                onChange={(e) => set("notes", e.currentTarget.value)}
                radius="md"
              />
            </Section>
          </Stack>
        </div>

        {/* Footer */}
        <div className="border-t border-gray-200 bg-white px-6 py-3">
          {error && <Text c="red" fz="sm" mb="xs">{error}</Text>}
          <Group justify="space-between">
            <Text fz="xs" c="dimmed">{dirty ? "Unsaved changes" : "All changes saved"}</Text>
            <Group gap="sm">
              <Button variant="default" radius="md" onClick={() => { setForm(initial); setError(null); }} disabled={!dirty || saving}>
                Discard
              </Button>
              <Button radius="md" onClick={save} disabled={!dirty} loading={saving}>
                Save changes
              </Button>
            </Group>
          </Group>
        </div>
      </div>
    </Drawer>
  );
};
