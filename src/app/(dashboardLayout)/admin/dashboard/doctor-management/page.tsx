import DoctorsTables from "@/components/modules/Admin/DoctorsTables";
import { getDoctors } from "@/services/doctor.services";
import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from "@tanstack/react-query";
import React from "react";

const DoctorManagementPage = async () => {
  const queryClient = new QueryClient();
  await queryClient.query({
    queryKey: ["doctors"],
    queryFn: getDoctors,
    staleTime: 1000 * 60 * 60,
    gcTime: 1000 * 60 * 60 * 6,
  });
  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <DoctorsTables />
    </HydrationBoundary>
  );
};

export default DoctorManagementPage;
