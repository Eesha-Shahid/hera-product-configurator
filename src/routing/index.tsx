import { IconListCheck, IconUsers } from "@tabler/icons-react";
import { RouteConfig } from "./types";
import { LeadTracker, UserManagement } from "../views";
import { Role } from "../types";

export const ROUTES: RouteConfig[] = [
  { 
    icon: <IconListCheck />, 
    label: "Lead Tracker", 
    description: "Everyone who saved a vanity design, where they are in the pipeline, and who to call next.",
    path: "tracking",
    roles: [Role.Admin, Role.SalesPerson],
    element: <LeadTracker />
  },
  { 
    icon: <IconUsers />, 
    label: "Manage Users", 
    description: "Approve new salespeople and manage who can access the console.",
    path: "manage-users" ,
    roles: [Role.Admin],
    element: <UserManagement />
  },
];
