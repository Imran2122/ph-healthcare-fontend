import AdminDashbaordContent from "@/components/modules/Dashboard/AdminDashbaordContent";
import { getDashbaordData } from "@/services/dashboard.services";
import { ApiResponse } from "@/types/api.type";
import { IAdminDashboardData } from "@/types/dashboardtypes";
import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from "@tanstack/react-query";
import React from "react";

const ADminDashboardPage = async () => {
  const quertClient = new QueryClient();

  await quertClient.prefetchQuery({
    queryKey: ["admin-Dashbaord-data"],
    queryFn: getDashbaordData,
    staleTime: 30 * 1000,
    gcTime: 5 * 60 * 1000,
  });

  // const dashbaordData = quertClient.getQueryData([
  //   "admin-Dashbaord-data",
  // ]) as ApiResponse<IAdminDashboardData>;

  return (
    <HydrationBoundary state={dehydrate(quertClient)}>
      <AdminDashbaordContent></AdminDashbaordContent>
    </HydrationBoundary>
  );
};

export default ADminDashboardPage;
