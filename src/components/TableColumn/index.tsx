import { IconMail } from "@tabler/icons-react";
import { IUser } from "../../lib/services/auth/types";
import { Action } from "../../types";
import { Column, ActionColumn } from "../CustomTable/types";
import { IUserManagementColumnProps } from "./types";

export const getUserManagementColumns = ({ useApproveMutation, useDeleteMutation, page, limit, search, filters }: IUserManagementColumnProps): Column<IUser>[] => [
  { 
    key: 'name', 
    label: 'Name',
    type: 'user',
    sort: true
  },
  { 
    key: 'email', 
    label: 'Email', 
    icon: <IconMail/>,
    sort: true
  },
  { 
    key: 'approved', 
    label: 'Approved', 
    render: (value: unknown) => (value ? "Yes" : "No"),
    options: 'boolean'
  },
  {
    key: 'deleted_at', 
    label: 'Deleted', 
    render: (value: unknown) => (value === 0 ? "No" : "Yes"),
    options: 'boolean'
  },
  {
    key: 'action',
    label: 'Actions',
    type: 'action',
    actions: (item) => {
      return [
        {
          key: item.approved === 'false' ? Action.Approve : Action.ResetApproval,
          onAction: async(item: IUser) => {
            await useApproveMutation.mutate({ id: item.id, approve: item.approved as string, page, limit, search, filters })
          }
        },
        {
          key: item.deleted_at === 'false' ? Action.Delete : Action.Restore,
          onAction: async(item: IUser) => await useDeleteMutation.mutate({ id: item.id, delete: item.deleted_at as string, page, limit, search, filters })
        }
      ];
    },
  } as ActionColumn<IUser>
];

