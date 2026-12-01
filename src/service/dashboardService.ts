import api from "./api";

import type {
  DashboardResponse,
  DashboardParams,
} from "../types/dashboard";

export const getDashboard = async (
  params: DashboardParams = {}
): Promise<DashboardResponse> => {
  const response = await api.get<DashboardResponse>(
    "/dashboard",
    {
      params,
    }
  );

  return response.data;
};
