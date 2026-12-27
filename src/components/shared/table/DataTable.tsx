import { Button, buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  type ColumnDef,
  type ColumnFiltersState,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  type PaginationState,
  type SortingState,
  type Updater,
  useReactTable,
} from "@tanstack/react-table";

import DataTablePagination from "@/components/shared/table/DataTablePagination";
import DataTableFilters, {
  type DataTableFilterDefinition,
} from "@/components/shared/table/DataTableFilters";
import DataTableSearch from "@/components/shared/table/DataTableSearch";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Loader2,
  MoreHorizontal,
} from "lucide-react";
import type { ReactNode } from "react";

interface DataTableAction<TData> {
  onView?: (data: TData) => void;
  onEdit?: (data: TData) => void;
  onDelete?: (data: TData) => void;
}

interface DataTableProps<TData> {
  data: TData[];
  columns: ColumnDef<TData, unknown>[];
  actions?: DataTableAction<TData>;
  toolbarActions?: ReactNode;
  emptyMessage?: string;
  isLoading?: boolean;
  sorting: {
    state: SortingState;
    onSortingChange: (state: SortingState) => void;
  };
  pagination?: {
    state: PaginationState;
    pageCount: number;
    onPaginationChange: (state: PaginationState) => void;
  };
  search?: {
    state: string;
    onSearchChange: (value: string) => void;
    placeholder?: string;
    debounceMs?: number;
  };
  filters?: {
    state: ColumnFiltersState;
    definitions: DataTableFilterDefinition[];
    onFiltersChange: (filters: ColumnFiltersState) => void;
    debounceMs?: number;
  };
}
const DataTable = <TData,>({
  data,
  columns,
  emptyMessage,
  actions,
  toolbarActions,
  isLoading,
  sorting,
  pagination,
  search,
  filters,
}: DataTableProps<TData>) => {
  const tableColumns: ColumnDef<TData, unknown>[] = actions
    ? [
        ...columns,
        {
          id: "actions",
          enableSorting: false,
          header: "Actions",
          cell: ({ row }) => {
            const rowData = row.original;
            return (
              <DropdownMenu>
                <DropdownMenuTrigger
                  className={buttonVariants({
                    variant: "ghost",
                    className: "h-8 w-8 p-0",
                  })}
                >
                  <span className="sr-only">Open Menu</span>
                  <MoreHorizontal className="h-4 w-4" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  {actions.onView && (
                    <DropdownMenuItem onClick={() => actions.onView?.(rowData)}>
                      View
                    </DropdownMenuItem>
                  )}
                  {actions.onEdit && (
                    <DropdownMenuItem onClick={() => actions.onEdit?.(rowData)}>
                      Edit
                    </DropdownMenuItem>
                  )}
                  {actions.onDelete && (
                    <DropdownMenuItem
                      onClick={() => actions.onDelete?.(rowData)}
                    >
                      Delete
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            );
          },
        },
      ]
    : columns;
  // const { getHeaderGroups, getCoreRowModel } = useReactTable({
  //   data,
  //   columns: tableColumns,
  //   getCoreRowModel: getCoreRowModel(),
  // });

  const table = useReactTable({
    data,
    columns: tableColumns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    manualSorting: !!sorting,
    manualPagination: !!pagination,
    manualFiltering: !!search || !!filters,
    pageCount: pagination?.pageCount,
    state: {
      ...(sorting ? { sorting: sorting.state } : {}),
      ...(pagination ? { pagination: pagination.state } : {}),
      ...(search ? { globalFilter: search.state } : {}),
      ...(filters ? { columnFilters: filters.state } : {}),
    },

    onSortingChange: sorting
      ? (updater) => {
          const currentSortingState = sorting.state;
          const nestSortingState =
            typeof updater === "function"
              ? updater(currentSortingState)
              : updater;

          sorting.onSortingChange(nestSortingState);
        }
      : undefined,
    onPaginationChange: pagination
      ? (updater: Updater<PaginationState>) => {
          const nextState =
            typeof updater === "function"
              ? updater(pagination.state)
              : updater;
          pagination.onPaginationChange(nextState);
        }
      : undefined,
    onGlobalFilterChange: search
      ? (updater) => {
          const nextFilter =
            typeof updater === "function"
              ? updater(search.state)
              : updater;
          search.onSearchChange(String(nextFilter ?? ""));
        }
      : undefined,
    onColumnFiltersChange: filters
      ? (updater) => {
          const nextFilters =
            typeof updater === "function"
              ? updater(filters.state)
              : updater;
          filters.onFiltersChange(nextFilters);
        }
      : undefined,
  });

  const { getHeaderGroups, getRowModel } = table;
  return (
    <>
      {(search || filters || toolbarActions) && (
        <div className="mb-4 flex flex-wrap items-start gap-3">
          {search && (
            <DataTableSearch
              debounceMs={search.debounceMs}
              onSearchChange={(value) => table.setGlobalFilter(value)}
              placeholder={search.placeholder}
              value={String(table.getState().globalFilter ?? "")}
            />
          )}
          {filters && (
            <DataTableFilters
              debounceMs={filters.debounceMs}
              definitions={filters.definitions}
              onFiltersChange={(nextFilters) =>
                table.setColumnFilters(nextFilters)
              }
              state={table.getState().columnFilters}
            />
          )}
          {toolbarActions && (
            <div className="ml-auto flex items-center gap-2">
              {toolbarActions}
            </div>
          )}
        </div>
      )}
      <div className="relative">
        {isLoading && (
          <div className="absolute inset-0 z-10 flex items-center justify-center rounded-lg bg-background/60 backdrop-blur-sm">
            <div className="flex items-center gap-2">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
              <span className="text-sm font-medium">Loading...</span>
            </div>
          </div>
        )}
        <div className=" rounded-lg border">
          <Table>
            <TableHeader>
              {getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map((header) => (
                    <TableHead key={header.id}>
                      {header.isPlaceholder ? null : header.column.getCanSort() ? (
                        <Button
                          variant={"ghost"}
                          onClick={header.column.getToggleSortingHandler()}
                          className="h-auto cursor-pointer p-0 font-semibold hover:bg-transparent hover:text-inherit focus-visible:ring-0"
                        >
                          {flexRender(
                            header.column.columnDef.header,
                            header.getContext(),
                          )}
                        </Button>
                      ) : (
                        flexRender(
                          header.column.columnDef.header,
                          header.getContext(),
                        )
                      )}

                      {header.column.getIsSorted() === "asc" ? (
                        <ArrowUp />
                      ) : header.column.getIsSorted() === "desc" ? (
                        <ArrowDown className="ml-1 h-4 w-4" />
                      ) : (
                        <ArrowUpDown className="ml-1 h-4 w-4 opacity-50" />
                      )}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {getRowModel().rows.length > 0 ? (
                getRowModel().rows.map((row) => (
                  <TableRow key={row.id}>
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id}>
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext(),
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={tableColumns.length}
                    className="h-24 text-center"
                  >
                    {emptyMessage ?? "No data available."}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
        {pagination && (
          <DataTablePagination
            key={pagination.state.pageSize}
            table={table}
          />
        )}
      </div>
    </>
  );
};

export default DataTable;
