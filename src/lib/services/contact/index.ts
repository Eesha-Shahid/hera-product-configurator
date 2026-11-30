import { AxiosInstance } from "axios";
import { to } from "../../utils";
import {
  AllContactsResponse,
  BulkAssignRequest,
  BulkAssignResponse,
  ContactFilters,
  ContactResponse,
  ContactStatsResponse,
  UpdateContactRequest,
} from "./types";

/** Drops empty values so the server only sees filters that are set. */
export const toParams = (values: Record<string, unknown>) =>
  Object.fromEntries(
    Object.entries(values).filter(([, v]) => v !== undefined && v !== null && v !== ""),
  );

export class ContactService {
  constructor(private _axios: AxiosInstance) {}

  async getAllContacts(page: number, limit: number, search: string, filters: ContactFilters): Promise<[AllContactsResponse | null, Error | null]> {
    const params = toParams({ page, limit, search, ...filters });
    const [res, err] = await to(this._axios.get<AllContactsResponse>("/v1/contacts/", { params }));
    if (err) {
      return [null, err];
    }
    return [res?.data ?? null, null];
  }

  async getStats(search: string, filters: ContactFilters): Promise<[ContactStatsResponse | null, Error | null]> {
    const params = toParams({ search, ...filters, stage: undefined, follow_up: undefined });
    const [res, err] = await to(this._axios.get<ContactStatsResponse>("/v1/contacts/stats", { params }));
    if (err) {
      return [null, err];
    }
    return [res?.data ?? null, null];
  }

  async exportContacts(search: string, filters: ContactFilters): Promise<[Blob | null, Error | null]> {
    const params = toParams({ search, ...filters });
    const [res, err] = await to(this._axios.get<Blob>("/v1/contacts/export", { params, responseType: "blob" }));
    if (err) {
      return [null, err];
    }
    return [res?.data ?? null, null];
  }

  async updateContact(request: UpdateContactRequest): Promise<[ContactResponse | null, Error | null]> {
    const [res, err] = await to(this._axios.post<ContactResponse>(`/v1/contacts/${request.contact.id}/update`, request.contact));
    if (err) {
      return [null, err];
    }
    return [res?.data ?? null, null];
  }

  async bulkAssign(request: BulkAssignRequest): Promise<[BulkAssignResponse | null, Error | null]> {
    const [res, err] = await to(this._axios.post<BulkAssignResponse>("/v1/contacts/bulk-assign", request));
    if (err) {
      return [null, err];
    }
    return [res?.data ?? null, null];
  }
}
