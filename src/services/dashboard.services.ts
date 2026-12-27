"use server";

import { httpClient } from "@/lib/axois/httpClient";
import { IAdminDashboardData } from "@/types/dashboardtypes";
import { success } from "zod";

export async function getDashbaordData() {
  try {
    const response = await httpClient.get<IAdminDashboardData>("/stats");
    return response;
  } catch (error: any) {
    console.log(error, "From Dashbaord server Action");
    return {
      success: false,
      message: error.message || "An error accure white feching Dashbaord",
      data: null,
      meta: null,
    };
  }
}
