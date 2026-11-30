import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { IContact } from "../../views/tracking/types";
import { useService } from "./useService";
import {
  BulkAssignRequest,
  BulkAssignResponse,
  ContactFilters,
  ContactResponse,
  UpdateContactRequest,
} from "../services/contact/types";
import { showNotification } from "../utils";
import { NotificationType } from "../../types";

export const useContact = () => {
  const queryClient = useQueryClient();
  const { contact } = useService();

  const loadClients = () => {
    return queryClient.getQueryData<IContact[]>(['contacts']);
  };

  // Every write changes counts and stages, so refresh lists and stats together.
  const refreshLeads = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: ['contacts'] }),
      queryClient.invalidateQueries({ queryKey: ['contactStats'] }),
    ]);

  const useUpdateMutation = useMutation<ContactResponse, Error, UpdateContactRequest>({
    mutationFn: async (data) => {
      const [res, err] = await contact.updateContact(data);
      if (err) throw err;
      return res!;
    },
    onSuccess: async () => {
      await refreshLeads();
      showNotification(NotificationType.Success, "Lead updated");
    },
    onError: (error) => {
      showNotification(NotificationType.Error, "Update failed", error.message);
    },
  });

  const useBulkAssignMutation = useMutation<BulkAssignResponse, Error, BulkAssignRequest>({
    mutationFn: async (data) => {
      const [res, err] = await contact.bulkAssign(data);
      if (err) throw err;
      return res!;
    },
    onSuccess: async (payload, variables) => {
      await refreshLeads();
      const count = payload.updated;
      showNotification(
        NotificationType.Success,
        variables.sales_person_email ? `Assigned ${count} lead${count === 1 ? "" : "s"}` : `Unassigned ${count} lead${count === 1 ? "" : "s"}`,
      );
    },
    onError: (error) => {
      showNotification(NotificationType.Error, "Assignment failed", error.message);
    },
  });

  const useContactQuery = (page: number, limit: number, search: string, filters: ContactFilters) => {
    return useQuery({
      queryKey: ['contacts', page, limit, search, filters],
      queryFn: async () => {
        const [res, err] = await contact.getAllContacts(page, limit, search, filters);
        if (err) {
          throw err;
        }
        return { contacts: res?.contacts || [], totalPages: res?.total_pages };
      },
      placeholderData: keepPreviousData,
    });
  };

  const useStatsQuery = (search: string, filters: ContactFilters) => {
    return useQuery({
      queryKey: ['contactStats', search, { ...filters, stage: undefined, follow_up: undefined }],
      queryFn: async () => {
        const [res, err] = await contact.getStats(search, filters);
        if (err) {
          throw err;
        }
        return res?.stats ?? null;
      },
      placeholderData: keepPreviousData,
    });
  };

  const exportLeads = async (search: string, filters: ContactFilters) => {
    const [blob, err] = await contact.exportContacts(search, filters);
    if (err || !blob) {
      showNotification(NotificationType.Error, "Export failed", err?.message);
      return;
    }
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `hera-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return {
    loadClients,
    useContactQuery,
    useStatsQuery,
    useUpdateMutation,
    useBulkAssignMutation,
    exportLeads,
  };
};
