import DoctorsTables from "@/components/modules/Admin/Doctormanagement/DoctorsTables";
import { getDoctors } from "@/services/doctor.services";
import { getSpecialties } from "@/services/specialty.services";
import { connection } from "next/server";
import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from "@tanstack/react-query";

const DoctorManagementPage = async ({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) => {
  await connection();

  const searchParamsObject = await searchParams;
  const urlParams = new URLSearchParams();

  Object.entries(searchParamsObject).forEach(([key, value]) => {
    if (Array.isArray(value)) {
      value.forEach((item) => urlParams.append(key, item));
    } else if (value !== undefined) {
      urlParams.set(key, value);
    }
  });

  const getPositiveInteger = (
    value: string | null,
    fallback: number,
  ) => {
    const parsedValue = Number(value);
    return Number.isSafeInteger(parsedValue) && parsedValue > 0
      ? parsedValue
      : fallback;
  };
  const page = getPositiveInteger(urlParams.get("page"), 1);
  const limit = getPositiveInteger(urlParams.get("limit"), 10);
  urlParams.set("page", String(page));
  urlParams.set("limit", String(limit));

  const queryParamsObject = {
    ...searchParamsObject,
    page: String(page),
    limit: String(limit),
  };
  const queryString = urlParams.toString();

  const queryClient = new QueryClient();
  const specialtyPrefetch = queryClient.fetchQuery({
    queryKey: ["specialties"],
    queryFn: getSpecialties,
    staleTime: 1000 * 60 * 60,
    gcTime: 1000 * 60 * 60 * 6,
  });

  const [, specialtyPrefetchError] = await Promise.all([
    queryClient.fetchQuery({
      queryKey: ["doctors", queryParamsObject],
      queryFn: () => getDoctors(queryString),
      staleTime: 1000 * 60 * 60,
      gcTime: 1000 * 60 * 60 * 6,
    }),
    specialtyPrefetch.then(
      () => null,
      (error: unknown) =>
        error instanceof Error
          ? error.message
          : "The specialty filter options could not be loaded.",
    ),
  ]);
  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <DoctorsTables
        queryString={queryString}
        queryParamsObject={queryParamsObject}
        specialtyPrefetchError={specialtyPrefetchError}
      />
    </HydrationBoundary>
  );
};

export default DoctorManagementPage;
