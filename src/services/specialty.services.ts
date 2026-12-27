"use server";

import { httpClient } from "@/lib/axois/httpClient";
import type { ISpecialty } from "@/types/specialty.type";

export const getSpecialties = async () =>
  httpClient.get<ISpecialty[]>("/specialties", { logErrors: false });
