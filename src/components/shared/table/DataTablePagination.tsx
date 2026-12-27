"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Table } from "@tanstack/react-table";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";
import { useState } from "react";

const PAGE_SIZE_OPTIONS = [1, 10, 15, 20, 50, 100];
const CUSTOM_PAGE_SIZE = "custom";

type PageItem = number | "ellipsis-start" | "ellipsis-end";

function getVisiblePages(currentPage: number, pageCount: number): PageItem[] {
  if (pageCount <= 7) {
    return Array.from({ length: pageCount }, (_, index) => index + 1);
  }

  const start = currentPage <= 5 ? 1 : Math.max(2, currentPage - 2);
  const end = currentPage <= 5
    ? 5
    : Math.min(pageCount - 1, currentPage + 2);
  const pages: PageItem[] = [1];

  if (start > 2) {
    pages.push("ellipsis-start");
  }

  for (let page = Math.max(2, start); page <= end; page += 1) {
    pages.push(page);
  }

  if (end < pageCount - 1) {
    pages.push("ellipsis-end");
  }

  pages.push(pageCount);
  return pages;
}

const DataTablePagination = <TData,>({ table }: { table: Table<TData> }) => {
  const { pageIndex, pageSize } = table.getState().pagination;
  const pageCount = Math.max(table.getPageCount(), 1);
  const currentPage = pageIndex + 1;
  const [isCustomPageSize, setIsCustomPageSize] = useState(
    !PAGE_SIZE_OPTIONS.includes(pageSize),
  );
  const [customPageSize, setCustomPageSize] = useState(String(pageSize));

  const parsedCustomPageSize = Number(customPageSize);
  const isValidCustomPageSize =
    Number.isSafeInteger(parsedCustomPageSize) && parsedCustomPageSize > 0;

  const setPageSize = (nextPageSize: number) => {
    table.setPagination((current) => ({
      ...current,
      pageIndex: 0,
      pageSize: nextPageSize,
    }));
  };

  const applyCustomPageSize = () => {
    if (isValidCustomPageSize) {
      setPageSize(parsedCustomPageSize);
    }
  };

  const visiblePages = getVisiblePages(currentPage, pageCount);

  return (
    <div className="flex flex-col gap-3 p-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
        <span>Rows per page</span>
        <Select
          value={isCustomPageSize ? CUSTOM_PAGE_SIZE : String(pageSize)}
          onValueChange={(value) => {
            if (!value) {
              return;
            }

            if (value === CUSTOM_PAGE_SIZE) {
              setCustomPageSize(String(pageSize));
              setIsCustomPageSize(true);
              return;
            }

            const nextPageSize = Number(value);
            if (Number.isSafeInteger(nextPageSize) && nextPageSize > 0) {
              setIsCustomPageSize(false);
              setPageSize(nextPageSize);
            }
          }}
        >
          <SelectTrigger aria-label="Rows per page" className="w-24">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {PAGE_SIZE_OPTIONS.map((size) => (
              <SelectItem key={size} value={String(size)}>
                {size}
              </SelectItem>
            ))}
            <SelectItem value={CUSTOM_PAGE_SIZE}>Custom</SelectItem>
          </SelectContent>
        </Select>
        {isCustomPageSize && (
          <div className="flex items-center gap-2">
            <Input
              aria-label="Custom rows per page"
              className="w-24"
              min={1}
              onChange={(event) => setCustomPageSize(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  applyCustomPageSize();
                }
              }}
              type="number"
              value={customPageSize}
            />
            <Button
              disabled={!isValidCustomPageSize}
              onClick={applyCustomPageSize}
              size="sm"
              type="button"
              variant="outline"
            >
              Apply
            </Button>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-end">
        <span className="mr-1 text-sm text-muted-foreground">
          Page {Math.min(currentPage, pageCount)} of {pageCount}
        </span>
        <div className="flex items-center gap-1">
          <Button
            aria-label="Go to first page"
            disabled={!table.getCanPreviousPage()}
            onClick={() => table.setPageIndex(0)}
            size="icon-sm"
            type="button"
            variant="outline"
          >
            <ChevronsLeft />
          </Button>
          <Button
            aria-label="Go to previous page"
            disabled={!table.getCanPreviousPage()}
            onClick={() => table.previousPage()}
            size="icon-sm"
            type="button"
            variant="outline"
          >
            <ChevronLeft />
          </Button>

          {visiblePages.map((item) =>
            typeof item === "number" ? (
              <Button
                aria-current={item === currentPage ? "page" : undefined}
                aria-label={`Go to page ${item}`}
                key={item}
                onClick={() => table.setPageIndex(item - 1)}
                size="icon-sm"
                type="button"
                variant={item === currentPage ? "default" : "outline"}
              >
                {item}
              </Button>
            ) : (
              <span
                aria-hidden="true"
                className="px-1 text-sm text-muted-foreground"
                key={item}
              >
                ...
              </span>
            ),
          )}

          <Button
            aria-label="Go to next page"
            disabled={!table.getCanNextPage()}
            onClick={() => table.nextPage()}
            size="icon-sm"
            type="button"
            variant="outline"
          >
            <ChevronRight />
          </Button>
          <Button
            aria-label="Go to last page"
            disabled={!table.getCanNextPage()}
            onClick={() => table.setPageIndex(pageCount - 1)}
            size="icon-sm"
            type="button"
            variant="outline"
          >
            <ChevronsRight />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default DataTablePagination;
