import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import { Stack } from "@mantine/core";
import debounce from "lodash/debounce";
import { useContact } from "../../lib/hooks/useClient";
import { useUser } from "../../lib/hooks/useUser";
import { useAuthContext } from "../../lib/hooks/useAuthContext";
import { ContactFilters, LeadUpdate } from "../../lib/services/contact/types";
import { IUser } from "../../lib/services/auth/types";
import { NotificationType, Role } from "../../types";
import { showNotification } from "../../lib/utils";
import { IContact, LeadStage } from "./types";
import { STAGE_BY_KEY, fieldsForStage, isTrue, toNumber } from "./pipeline";
import { StatCards, PipelineTabs } from "./components/Overview";
import { Toolbar, ViewMode } from "./components/Toolbar";
import { LeadTable } from "./components/LeadTable";
import { LeadBoard } from "./components/LeadBoard";
import { LeadDrawer } from "./components/LeadDrawer";
import { BulkBar } from "./components/BulkBar";

const FILTER_KEYS: (keyof ContactFilters)[] = ["stage", "buying_phase", "assignment", "sales_person", "follow_up", "sort"];
const BOARD_LIMIT = 200;

export const LeadTracker = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuthContext();
  const isAdmin = user?.role === Role.Admin;

  // ── State, mirrored into the URL so a view can be bookmarked or shared ──
  const [page, setPage] = useState(() => Number(searchParams.get("page") || 1));
  const [limit, setLimit] = useState(() => Number(searchParams.get("limit") || 25));
  const [view, setView] = useState<ViewMode>(() => (searchParams.get("view") === "board" ? "board" : "table"));
  const [search, setSearch] = useState(() => searchParams.get("search") || "");
  const [debouncedSearch, setDebouncedSearch] = useState(search);
  const [filters, setFilters] = useState<ContactFilters>(() =>
    Object.fromEntries(FILTER_KEYS.map((k) => [k, searchParams.get(k) || ""])) as ContactFilters,
  );

  const [selection, setSelection] = useState<number[]>([]);
  const [openId, setOpenId] = useState<number | null>(() => (searchParams.get("lead") ? Number(searchParams.get("lead")) : null));
  const [focusAppointment, setFocusAppointment] = useState(false);
  const [exporting, setExporting] = useState(false);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const pushSearch = useCallback(debounce((value: string) => { setDebouncedSearch(value); setPage(1); }, 350), []);

  useEffect(() => {
    const next = new URLSearchParams();
    if (page > 1) next.set("page", String(page));
    if (limit !== 25) next.set("limit", String(limit));
    if (view === "board") next.set("view", "board");
    if (debouncedSearch) next.set("search", debouncedSearch);
    FILTER_KEYS.forEach((k) => filters[k] && next.set(k, String(filters[k])));
    if (openId) next.set("lead", String(openId));
    if (next.toString() !== searchParams.toString()) setSearchParams(next, { replace: true });
  }, [page, limit, view, debouncedSearch, filters, openId, searchParams, setSearchParams]);

  // ── Data ──
  const { useContactQuery, useStatsQuery, useUpdateMutation, useBulkAssignMutation, exportLeads } = useContact();
  const { useUsersQuery } = useUser();
  const { data: users } = useUsersQuery();

  const boardFilters = useMemo(() => ({ ...filters, stage: "" }), [filters]);
  const list = useContactQuery(view === "board" ? 1 : page, view === "board" ? BOARD_LIMIT : limit, debouncedSearch, view === "board" ? boardFilters : filters);
  const stats = useStatsQuery(debouncedSearch, filters);

  const contacts = useMemo(() => list.data?.contacts ?? [], [list.data]);
  const totalPages = list.data?.totalPages ?? 1;

  const salespeople = useMemo(
    () =>
      (users ?? [])
        .filter((u: IUser) => u.role === Role.SalesPerson && isTrue(u.approved) && toNumber(u.deleted_at) === 0)
        .map((u: IUser) => ({ value: u.email, label: u.name })),
    [users],
  );

  // Keep the open lead fresh after saves, even if it leaves the current page.
  const [openSnapshot, setOpenSnapshot] = useState<IContact | null>(null);
  const openContact = contacts.find((c) => c.id === openId) ?? (openSnapshot?.id === openId ? openSnapshot : null);
  useEffect(() => {
    const found = contacts.find((c) => c.id === openId);
    if (found) setOpenSnapshot(found);
  }, [contacts, openId]);

  // ── Actions ──
  const setFilter = (key: keyof ContactFilters, value: string) => {
    setFilters((f) => ({ ...f, [key]: value }));
    setPage(1);
    setSelection([]);
  };

  const clearFilters = () => {
    setSearch("");
    setDebouncedSearch("");
    setFilters((f) => ({ ...Object.fromEntries(FILTER_KEYS.map((k) => [k, ""])), sort: f.sort, stage: f.stage }) as ContactFilters);
    setPage(1);
  };

  const openLead = (c: IContact, appointment = false) => {
    setOpenSnapshot(c);
    setOpenId(c.id);
    setFocusAppointment(appointment);
  };

  const save = async (update: LeadUpdate) => {
    await useUpdateMutation.mutateAsync({ contact: update }).catch(() => undefined);
  };

  const moveTo = async (c: IContact, stage: LeadStage) => {
    const order = ["new", "contacted", "appointment", "visited", "won"];
    const from = c.stage ?? "new";
    if (order.indexOf(stage) < order.indexOf(from)) {
      showNotification(NotificationType.Error, "Leads only move forward on the board", "Open the lead to change its details instead.");
      return;
    }
    const fields = fieldsForStage(c, stage);
    if (fields === "needs-date") {
      showNotification(NotificationType.Success, "Pick the appointment date", `Set when ${c.name} is visiting the showroom.`);
      openLead(c, true);
      return;
    }
    if (!fields || Object.keys(fields).length === 0) return;
    await useUpdateMutation.mutateAsync({ contact: { id: c.id, ...fields } }).catch(() => undefined);
    showNotification(NotificationType.Success, `${c.name} moved to ${STAGE_BY_KEY[stage].label}`);
  };

  const doExport = async () => {
    setExporting(true);
    await exportLeads(debouncedSearch, filters);
    setExporting(false);
  };

  return (
    <Stack gap="lg" pb={96}>
      <StatCards
        stats={stats.data}
        loading={stats.isLoading}
        isAdmin={isAdmin}
        followUpActive={filters.follow_up === "due"}
        unassignedActive={filters.assignment === "unassigned"}
        onFollowUpClick={() => setFilter("follow_up", filters.follow_up === "due" ? "" : "due")}
        onUnassignedClick={() => setFilter("assignment", filters.assignment === "unassigned" ? "" : "unassigned")}
        onAppointmentsClick={() => {
          setFilters((f) => ({ ...f, stage: "appointment", sort: "appointment" }));
          setPage(1);
        }}
      />

      {view === "table" && <PipelineTabs stats={stats.data} value={filters.stage || ""} onChange={(s) => setFilter("stage", s)} />}

      <Toolbar
        search={search}
        onSearch={(v) => { setSearch(v); pushSearch(v); }}
        filters={filters}
        onFilter={setFilter}
        onClear={clearFilters}
        isAdmin={isAdmin}
        salespeople={salespeople}
        view={view}
        onView={(v) => { setView(v); setSelection([]); }}
        onExport={doExport}
        exporting={exporting}
      />

      {list.isError ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
          Couldn't load leads: {(list.error as Error)?.message}. Check your connection and try again.
        </div>
      ) : view === "table" ? (
        <LeadTable
          contacts={contacts}
          loading={list.isLoading || list.isFetching && contacts.length === 0}
          isAdmin={isAdmin}
          selection={selection}
          onSelectionChange={setSelection}
          onOpen={(c) => openLead(c)}
          page={page}
          totalPages={totalPages}
          limit={limit}
          onPageChange={(p) => { setPage(p); window.scrollTo({ top: 0, behavior: "smooth" }); }}
          onLimitChange={(l) => { setLimit(l); setPage(1); }}
        />
      ) : (
        <LeadBoard
          contacts={contacts}
          loading={list.isLoading}
          total={stats.data?.total ?? contacts.length}
          onOpen={(c) => openLead(c)}
          onMove={moveTo}
        />
      )}

      {isAdmin && (
        <BulkBar
          count={selection.length}
          salespeople={salespeople}
          loading={useBulkAssignMutation.isPending}
          onClear={() => setSelection([])}
          onAssign={async (email) => {
            await useBulkAssignMutation.mutateAsync({ contact_ids: selection, sales_person_email: email }).catch(() => undefined);
            setSelection([]);
          }}
        />
      )}

      <LeadDrawer
        contact={openContact}
        opened={openId !== null && openContact !== null}
        onClose={() => { setOpenId(null); setFocusAppointment(false); }}
        isAdmin={isAdmin}
        salespeople={salespeople}
        saving={useUpdateMutation.isPending}
        onSave={save}
        focusAppointment={focusAppointment}
      />
    </Stack>
  );
};
