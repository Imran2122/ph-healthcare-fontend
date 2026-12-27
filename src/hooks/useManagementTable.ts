"use client";

import type { ApiResponse } from "@/types/api.type";
import {
  useQuery,
  type QueryKey,
} from "@tanstack/react-query";
import type {
  ColumnFiltersState,
  PaginationState,
  SortingState,
} from "@tanstack/react-table";
import { usePathname, useRouter } from "next/navigation";
import { useTransition } from "react";

type SearchParams = Record<string, string | string[] | undefined>;
type UrlParamUpdates = Record<string, string | string[] | null>;

export type ManagementTableFilterBinding =
  | { id: string; type: "multi-select"; param: string }
  | { id: string; type: "single-select"; param: string }
  | {
      id: string;
      type: "range";
      minParam: string;
      maxParam: string;
    };

interface UseManagementTableOptions<TData> {
  queryKey: QueryKey;
  queryParams: SearchParams;
  queryString: string;
  queryFn: (queryString: string) => Promise<ApiResponse<TData[]>>;
  sortFieldByColumnId?: Record<string, string>;
  columnIdBySortField?: Record<string, string>;
  filterBindings?: ManagementTableFilterBinding[];
  staleTime?: number;
  gcTime?: number;
}

const getPositiveInteger = (
  value: string | string[] | undefined,
  fallback: number,
) => {
  const parsedValue = Number(Array.isArray(value) ? value[0] : value);
  return Number.isSafeInteger(parsedValue) && parsedValue > 0
    ? parsedValue
    : fallback;
};

const getFirstParamValue = (value: string | string[] | undefined) =>
  Array.isArray(value) ? (value[0] ?? "") : (value ?? "");

const useManagementTable = <TData,>({
  queryKey,
  queryParams,
  queryString,
  queryFn,
  sortFieldByColumnId = {},
  columnIdBySortField = {},
  filterBindings = [],
  staleTime = 1000 * 60 * 60,
  gcTime = 1000 * 60 * 60 * 6,
}: UseManagementTableOptions<TData>) => {
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();
  const { data: response, isLoading } = useQuery({
    queryKey: [...queryKey, queryParams],
    queryFn: () => queryFn(queryString),
    staleTime,
    gcTime,
  });

  const updateUrlParams = (updates: UrlParamUpdates) => {
    const searchParams = new URLSearchParams();

    Object.entries(queryParams).forEach(([key, value]) => {
      if (Array.isArray(value)) {
        value.forEach((item) => searchParams.append(key, item));
      } else if (value !== undefined) {
        searchParams.set(key, value);
      }
    });

    Object.entries(updates).forEach(([key, value]) => {
      if (value === null) {
        searchParams.delete(key);
      } else if (Array.isArray(value)) {
        searchParams.delete(key);
        value.forEach((item) => searchParams.append(key, item));
      } else {
        searchParams.set(key, value);
      }
    });

    const query = searchParams.toString();
    startTransition(() => {
      router.replace(query ? `${pathname}?${query}` : pathname, {
        scroll: false,
      });
    });
  };

  const sortBy = getFirstParamValue(queryParams.sortBy);
  const sortOrder = getFirstParamValue(queryParams.sortOrder);
  const sortColumnId = sortBy
    ? (columnIdBySortField[sortBy] ?? sortBy)
    : null;
  const sorting: SortingState = sortColumnId
    ? [{ id: sortColumnId, desc: sortOrder === "desc" }]
    : [];
  const pageCount = Math.max(response?.meta?.totalPages ?? 1, 1);
  const currentPage = Math.min(
    response?.meta?.page ?? getPositiveInteger(queryParams.page, 1),
    pageCount,
  );
  const pageSize =
    response?.meta?.limit ?? getPositiveInteger(queryParams.limit, 10);
  const columnFilters: ColumnFiltersState = [];

  filterBindings.forEach((binding) => {
    if (binding.type === "multi-select") {
      const values = queryParams[binding.param];
      const selectedValues = Array.isArray(values)
        ? values
        : values
          ? [values]
          : [];
      if (selectedValues.length > 0) {
        columnFilters.push({ id: binding.id, value: selectedValues });
      }
      return;
    }

    if (binding.type === "single-select") {
      const value = getFirstParamValue(queryParams[binding.param]);
      if (value) {
        columnFilters.push({ id: binding.id, value });
      }
      return;
    }

    const minimum = getFirstParamValue(queryParams[binding.minParam]);
    const maximum = getFirstParamValue(queryParams[binding.maxParam]);
    if (minimum || maximum) {
      columnFilters.push({
        id: binding.id,
        value: {
          ...(minimum ? { min: minimum } : {}),
          ...(maximum ? { max: maximum } : {}),
        },
      });
    }
  });

  const onSortingChange = (nextSorting: SortingState) => {
    const activeSort = nextSorting[0];
    const updates: UrlParamUpdates = { page: "1" };

    if (activeSort) {
      updates.sortBy =
        sortFieldByColumnId[activeSort.id] ?? activeSort.id;
      updates.sortOrder = activeSort.desc ? "desc" : "asc";
    } else {
      updates.sortBy = null;
      updates.sortOrder = null;
    }

    updateUrlParams(updates);
  };

  const onPaginationChange = ({
    pageIndex,
    pageSize: nextPageSize,
  }: PaginationState) => {
    updateUrlParams({
      page: String(pageIndex + 1),
      limit: String(nextPageSize),
    });
  };

  const onSearchChange = (searchTerm: string) => {
    const normalizedSearchTerm = searchTerm.trim();
    updateUrlParams({
      searchTerm: normalizedSearchTerm || null,
      page: "1",
    });
  };

  const onFiltersChange = (nextFilters: ColumnFiltersState) => {
    const updates: UrlParamUpdates = { page: "1" };
    filterBindings.forEach((binding) => {
      if (binding.type === "range") {
        updates[binding.minParam] = null;
        updates[binding.maxParam] = null;
      } else {
        updates[binding.param] = null;
      }
    });

    nextFilters.forEach(({ id, value }) => {
      const binding = filterBindings.find((item) => item.id === id);
      if (!binding) {
        return;
      }

      if (binding.type === "multi-select" && Array.isArray(value)) {
        const selected = value.filter(
          (item): item is string => typeof item === "string",
        );
        updates[binding.param] = selected.length ? selected : null;
      } else if (
        binding.type === "single-select" &&
        typeof value === "string"
      ) {
        updates[binding.param] = value || null;
      } else if (
        binding.type === "range" &&
        value !== null &&
        typeof value === "object"
      ) {
        const range = value as Record<string, unknown>;
        if (typeof range.min === "string" && range.min) {
          updates[binding.minParam] = range.min;
        }
        if (typeof range.max === "string" && range.max) {
          updates[binding.maxParam] = range.max;
        }
      }
    });

    updateUrlParams(updates);
  };

  return {
    data: response?.data ?? [],
    response,
    isLoading: isLoading || isPending,
    pageCount,
    pagination: {
      state: {
        pageIndex: currentPage - 1,
        pageSize,
      },
      pageCount,
      onPaginationChange,
    },
    sorting: {
      state: sorting,
      onSortingChange,
    },
    search: {
      state: getFirstParamValue(queryParams.searchTerm),
      onSearchChange,
    },
    filters: {
      state: columnFilters,
      onFiltersChange,
    },
  };
};

export default useManagementTable;
