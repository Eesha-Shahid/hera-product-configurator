import { IContact, LeadStage } from "../../../views/tracking/types"
import { PaginationRequest } from "../user/types";

export type AllContactsResponse = {
  total_pages: number | null;
  contacts: IContact[] | null;
}

export type ContactResponse = {
  contact: IContact | null;
}

export interface ContactStats {
  total: number;
  by_stage: Record<LeadStage, number>;
  new_this_week: number;
  follow_ups_due: number;
  upcoming_appointments: number;
  unassigned: number;
  conversion_rate: number;
}

export type ContactStatsResponse = {
  stats: ContactStats;
}

/**
 * Query parameters understood by GET /v1/contacts/, /stats and /export.
 * Empty strings are dropped before the request is sent.
 */
export interface ContactFilters {
  buying_phase?: string;
  visited_showroom?: string;
  purchased?: string;
  stage?: string;
  assignment?: string;
  sales_person?: string;
  follow_up?: string;
  sort?: string;
}

/**
 * Body of POST /v1/contacts/{id}/update. Fields left out are not changed.
 * Dates are Unix seconds; send 0 to clear a date.
 */
export interface LeadUpdate {
  id: number;
  customer_buying_phase?: number;
  key_collection_date?: number;
  interested_products?: string;
  followed_up_date_1?: number;
  followed_up_date_2?: number;
  followed_up_date_3?: number;
  visited_showroom?: boolean;
  next_showroom_appointment_date?: number;
  purchased?: boolean;
  notes?: string;
  sales_person?: { email: string };
}

export interface UpdateContactRequest extends PaginationRequest {
  contact: LeadUpdate;
  filters?: ContactFilters;
}

export interface BulkAssignRequest {
  contact_ids: number[];
  sales_person_email: string;
}

export type BulkAssignResponse = {
  updated: number;
}
