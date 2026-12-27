"use server";

import axios from "axios";
import { httpClient } from "@/lib/axois/httpClient";
import { IDoctor } from "@/types/doctor.type.type";
import { ICreateDoctorPayloadSchema } from "@/zod/doctor.validation";
import type { ICreateDoctorPayload } from "@/zod/doctor.validation";
import { IUpdateDoctorPayloadSchema } from "@/zod/doctor-update.validation";
import type { IUpdateDoctorPayload } from "@/zod/doctor-update.validation";

const sortFieldAliases: Record<string, string> = {
  specialties: "specialties._count",
  status: "user.status",
};

export const getDoctors = async (queryString: string) => {
  try {
    const params = new URLSearchParams(queryString);
    const sortBy = params.get("sortBy");
    if (sortBy && sortFieldAliases[sortBy]) {
      params.set("sortBy", sortFieldAliases[sortBy]);
    }

    const normalizedQuery = params.toString();
    const doctors = await httpClient.get<IDoctor[]>(
      normalizedQuery ? `/doctors?${normalizedQuery}` : "/doctors",
    );
    return doctors;
  } catch (error) {
    console.log("ettot fetching doctor");
    throw error;
  }
};

export const getDoctorById = async (id: string | number) => {
  try {
    return await httpClient.get<IDoctor>(`/doctors/${id}`);
  } catch (error: unknown) {
    if (axios.isAxiosError<{ message?: unknown }>(error)) {
      const message = error.response?.data?.message;
      if (typeof message === "string" && message.trim()) {
        throw new Error(message);
      }
    }

    throw error;
  }
};

export const createDoctor = async (payload: ICreateDoctorPayload) => {
  const parsedPayload = ICreateDoctorPayloadSchema.safeParse(payload);

  if (!parsedPayload.success) {
    throw new Error(parsedPayload.error.issues[0]?.message ?? "Invalid doctor data");
  }

  try {
    return await httpClient.post<IDoctor>(
      "/users/create-doctor",
      parsedPayload.data,
    );
  } catch (error: unknown) {
    if (axios.isAxiosError<{ message?: unknown }>(error)) {
      const message = error.response?.data?.message;
      if (typeof message === "string" && message.trim()) {
        throw new Error(message);
      }
    }

    throw error;
  }
};

export const updateDoctor = async (
  id: string | number,
  payload: IUpdateDoctorPayload,
) => {
  const parsedPayload = IUpdateDoctorPayloadSchema.safeParse(payload);

  if (!parsedPayload.success) {
    throw new Error(
      parsedPayload.error.issues[0]?.message ?? "Invalid doctor data",
    );
  }

  try {
    return await httpClient.patch<IDoctor>(`/doctors/${id}`, {
      payload: parsedPayload.data,
    });
  } catch (error: unknown) {
    if (axios.isAxiosError<{ message?: unknown }>(error)) {
      const message = error.response?.data?.message;
      if (typeof message === "string" && message.trim()) {
        throw new Error(message);
      }
    }

    throw error;
  }
};

export const deleteDoctor = async (id: string | number) => {
  try {
    return await httpClient.delete<unknown>(`/doctors/${id}`);
  } catch (error: unknown) {
    if (axios.isAxiosError<{ message?: unknown }>(error)) {
      const message = error.response?.data?.message;
      if (typeof message === "string" && message.trim()) {
        throw new Error(message);
      }
    }

    throw error;
  }
};
