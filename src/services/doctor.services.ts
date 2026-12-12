"use server";

import { httpClient } from "@/lib/axois/httpClient";
import { IDoctor } from "@/types/doctor.type.type";

export const getDoctors = async () => {
  try {
    const doctors = await httpClient.get<IDoctor[]>("/doctors");
    return doctors;
  } catch (error) {
    console.log("ettot fetching doctor");
    throw error;
  }
};
