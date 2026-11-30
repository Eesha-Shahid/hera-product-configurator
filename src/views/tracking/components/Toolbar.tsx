import { ActionIcon, Button, Group, SegmentedControl, Select, TextInput, Tooltip } from "@mantine/core";
import { IconAlertTriangle, IconDownload, IconLayoutKanban, IconList, IconSearch, IconX } from "@tabler/icons-react";
import { BuyingPhase } from "../../../types";
import { ContactFilters } from "../../../lib/services/contact/types";
import { SORT_OPTIONS } from "../pipeline";

export type ViewMode = "table" | "board";


interface ToolbarProps {
  search: string;
  onSearch: (value: string) => void;
  filters: ContactFilters;
  onFilter: (key: keyof ContactFilters, value: string) => void;
  onClear: () => void;
  isAdmin: boolean;
  salespeople: { value: string; label: string }[];
  view: ViewMode;
  onView: (view: ViewMode) => void;
  onExport: () => void;
  exporting: boolean;
}

export const Toolbar = ({ search, onSearch, filters, onFilter, onClear, isAdmin, salespeople, view, onView, onExport, exporting }: ToolbarProps) => {
  const hasFilters = Boolean(search || filters.buying_phase || filters.sales_person || filters.assignment || filters.follow_up);
  const followUpOnly = filters.follow_up === "due";

  const ownerOptions = [
    { value: "unassigned", label: "Unassigned" },
    ...salespeople,
  ];
  const ownerValue = filters.assignment === "unassigned" ? "unassigned" : filters.sales_person || null;

  return (
    <Group justify="space-between" gap="sm" wrap="wrap">
      <Group gap="sm" wrap="wrap">
        <TextInput
          w={270}
          radius="md"
          placeholder={isAdmin ? "Search name, email, phone or salesperson" : "Search name, email or phone"}
          leftSection={<IconSearch size={16} />}
          rightSection={search ? <ActionIcon variant="subtle" color="gray" size="sm" onClick={() => onSearch("")}><IconX size={14} /></ActionIcon> : null}
          value={search}
          onChange={(e) => onSearch(e.currentTarget.value)}
          aria-label="Search leads"
        />
        <Select
          w={190}
          radius="md"
          clearable
          placeholder="Buying phase"
          data={Object.values(BuyingPhase).map((label, i) => ({ value: String(i), label }))}
          value={filters.buying_phase || null}
          onChange={(v) => onFilter("buying_phase", v ?? "")}
          aria-label="Buying phase"
        />
        {isAdmin && (
          <Select
            w={180}
            radius="md"
            clearable
            searchable
            placeholder="Salesperson"
            data={ownerOptions}
            value={ownerValue}
            onChange={(v) => {
              if (v === "unassigned") {
                onFilter("sales_person", "");
                onFilter("assignment", "unassigned");
              } else {
                onFilter("assignment", "");
                onFilter("sales_person", v ?? "");
              }
            }}
            aria-label="Salesperson"
          />
        )}
        <Button
          radius="md"
          variant={followUpOnly ? "filled" : "default"}
          color={followUpOnly ? "red" : undefined}
          leftSection={<IconAlertTriangle size={16} />}
          onClick={() => onFilter("follow_up", followUpOnly ? "" : "due")}
        >
          Follow-up due
        </Button>
        {hasFilters && (
          <Button variant="subtle" color="gray" radius="md" leftSection={<IconX size={14} />} onClick={onClear}>
            Clear
          </Button>
        )}
      </Group>

      <Group gap="sm" wrap="nowrap" ml="auto">
        <Select
          w={170}
          radius="md"
          data={SORT_OPTIONS}
          value={filters.sort || "newest"}
          onChange={(v) => onFilter("sort", v === "newest" ? "" : v ?? "")}
          allowDeselect={false}
          aria-label="Sort"
        />
        <SegmentedControl
          radius="md"
          value={view}
          onChange={(v) => onView(v as ViewMode)}
          data={[
            { value: "table", label: <Tooltip label="List" withArrow><span className="flex items-center"><IconList size={18} /></span></Tooltip> },
            { value: "board", label: <Tooltip label="Pipeline board" withArrow><span className="flex items-center"><IconLayoutKanban size={18} /></span></Tooltip> },
          ]}
          aria-label="View"
        />
        <Button radius="md" variant="light" leftSection={<IconDownload size={16} />} loading={exporting} onClick={onExport}>
          Export
        </Button>
      </Group>
    </Group>
  );
};
