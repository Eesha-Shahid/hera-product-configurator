import { IFilter } from "../CustomTable/types";

  export const getUserManagementFilters: IFilter[] = [
    {
      key: 'approved',
      label: 'Approved',
      options: [
        { value: 'true', label: 'Yes' },
        { value: 'false', label: 'No' },
      ]
    },
    {
      key: 'deleted',
      label: 'Deleted',
      options: [
        { value: 'true', label: 'Yes' },
        { value: 'false', label: 'No' },
      ]
    }
  ];