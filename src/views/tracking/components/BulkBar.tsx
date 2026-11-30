import { Button, Group, Paper, Select, Text, Transition } from "@mantine/core";
import { IconUserCheck, IconX } from "@tabler/icons-react";
import { useState } from "react";

interface BulkBarProps {
  count: number;
  salespeople: { value: string; label: string }[];
  loading: boolean;
  onAssign: (email: string) => void;
  onClear: () => void;
}

const UNASSIGN = "__unassign__";

/** Floating bar for acting on the selected leads (admins only). */
export const BulkBar = ({ count, salespeople, loading, onAssign, onClear }: BulkBarProps) => {
  const [target, setTarget] = useState<string | null>(null);
  return (
    <Transition mounted={count > 0} transition="slide-up" duration={180}>
      {(styles) => (
        <div style={styles} className="fixed bottom-8 left-1/2 z-50 -translate-x-1/2">
          <Paper shadow="xl" radius="xl" px="lg" py="sm" className="border border-gray-200" bg="dark.8">
            <Group gap="md" wrap="nowrap">
              <Text c="white" fw={600} fz="sm">{count} selected</Text>
              <Select
                w={220}
                size="sm"
                radius="xl"
                placeholder="Assign to…"
                searchable
                data={[...salespeople, { value: UNASSIGN, label: "Unassign" }]}
                value={target}
                onChange={setTarget}
                comboboxProps={{ withinPortal: true }}
              />
              <Button
                radius="xl"
                size="sm"
                leftSection={<IconUserCheck size={16} />}
                disabled={!target}
                loading={loading}
                onClick={() => target && onAssign(target === UNASSIGN ? "" : target)}
              >
                Apply
              </Button>
              <Button radius="xl" size="sm" variant="subtle" color="gray" leftSection={<IconX size={14} />} onClick={onClear}>
                Clear
              </Button>
            </Group>
          </Paper>
        </div>
      )}
    </Transition>
  );
};
