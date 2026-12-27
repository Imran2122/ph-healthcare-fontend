import AdminDashbaordContent from "@/components/modules/Dashboard/AdminDashbaordContent";
import { getDashbaordData } from "@/services/dashboard.services";
import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from "@tanstack/react-query";
import { connection } from "next/server";
import React from "react";

const ADminDashboardPage = async () => {
  await connection();
  const quertClient = new QueryClient();

  await quertClient.prefetchQuery({
    queryKey: ["admin-Dashbaord-data"],
    queryFn: getDashbaordData,
    staleTime: 30 * 1000,
    gcTime: 5 * 60 * 1000,
  });

  return (
    <HydrationBoundary state={dehydrate(quertClient)}>
      <AdminDashbaordContent></AdminDashbaordContent>
    </HydrationBoundary>
  );
};

export default ADminDashboardPage;
