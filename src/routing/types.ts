import React from "react"
import { Role } from "../types";

export type RouteConfig = {
  icon: React.ReactNode;
  label: string;
  description?: string;
  path: string;
  roles: Role[];
  element: React.ReactNode;
}