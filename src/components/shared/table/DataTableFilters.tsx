"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { ColumnFiltersState } from "@tanstack/react-table";
import { ListFilter } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export interface DataTableFilterOption {
  label: string;
  value: string;
}

interface BaseFilterDefinition {
  id: string;
  label: string;
}

export type DataTableFilterDefinition =
  | (BaseFilterDefinition & {
      type: "multi-select";
      options: DataTableFilterOption[];
    })
  | (BaseFilterDefinition & {
      type: "single-select";
      options: DataTableFilterOption[];
      placeholder?: string;
    })
  | (BaseFilterDefinition & {
      type: "range";
      minPlaceholder?: string;
      maxPlaceholder?: string;
    });

interface DataTableFiltersProps {
  definitions: DataTableFilterDefinition[];
  state: ColumnFiltersState;
  onFiltersChange: (filters: ColumnFiltersState) => void;
  debounceMs?: number;
}

interface RangeFilterValue {
  min?: string;
  max?: string;
}

const NO_FILTER_VALUE = "__no_filter__";

const getFilterValue = (filters: ColumnFiltersState, id: string) =>
  filters.find((filter) => filter.id === id)?.value;

const setFilterValue = (
  filters: ColumnFiltersState,
  id: string,
  value: unknown,
): ColumnFiltersState => {
  const remainingFilters = filters.filter((filter) => filter.id !== id);
  return value === undefined
    ? remainingFilters
    : [...remainingFilters, { id, value }];
};

const readRangeValue = (value: unknown): RangeFilterValue => {
  if (!value || typeof value !== "object") {
    return {};
  }

  const range = value as Record<string, unknown>;
  return {
    ...(typeof range.min === "string" ? { min: range.min } : {}),
    ...(typeof range.max === "string" ? { max: range.max } : {}),
  };
};

const isValidRange = (value: RangeFilterValue) => {
  const min = value.min === undefined ? undefined : Number(value.min);
  const max = value.max === undefined ? undefined : Number(value.max);

  return (
    (min === undefined || (value.min !== "" && Number.isFinite(min))) &&
    (max === undefined || (value.max !== "" && Number.isFinite(max))) &&
    (min === undefined || min >= 0) &&
    (max === undefined || max >= 0) &&
    (min === undefined || max === undefined || min <= max)
  );
};

const DataTableFilters = ({
  definitions,
  state,
  onFiltersChange,
  debounceMs = 700,
}: DataTableFiltersProps) => {
  const stateKey = JSON.stringify(state);
  const [previousStateKey, setPreviousStateKey] = useState(stateKey);
  const [draftState, setDraftState] = useState(state);
  const [isOpen, setIsOpen] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, [stateKey]);

  useEffect(
    () => () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    },
    [],
  );

  if (stateKey !== previousStateKey) {
    setPreviousStateKey(stateKey);
    setDraftState(state);
  }

  const scheduleApply = (nextState: ColumnFiltersState) => {
    setDraftState(nextState);
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    if (
      definitions.some((definition) => {
        if (definition.type !== "range") {
          return false;
        }
        return !isValidRange(
          readRangeValue(getFilterValue(nextState, definition.id)),
        );
      })
    ) {
      return;
    }

    timeoutRef.current = setTimeout(() => {
      onFiltersChange(nextState);
      timeoutRef.current = null;
    }, debounceMs);
  };

  const applyImmediately = (nextState: ColumnFiltersState) => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    onFiltersChange(nextState);
    setIsOpen(false);
  };

  const clearFilters = () => applyImmediately([]);
  const hasInvalidRange = definitions.some((definition) => {
    if (definition.type !== "range") {
      return false;
    }
    return !isValidRange(
      readRangeValue(getFilterValue(draftState, definition.id)),
    );
  });

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger
        render={
          <Button type="button" variant="outline">
            <ListFilter aria-hidden="true" />
            Filters
            {state.length > 0 && (
              <Badge className="ml-1" variant="secondary">
                {state.length}
              </Badge>
            )}
          </Button>
        }
      />
      <PopoverContent
        align="start"
        className="max-h-[75vh] w-80 overflow-y-auto"
      >
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-semibold">Filters</h2>
          <Button
            disabled={draftState.length === 0}
            onClick={clearFilters}
            size="sm"
            type="button"
            variant="ghost"
          >
            Clear all
          </Button>
        </div>

        <div className="space-y-5">
          {definitions.map((definition) => {
            const filterValue = getFilterValue(draftState, definition.id);

            if (definition.type === "multi-select") {
              const selectedValues = Array.isArray(filterValue)
                ? filterValue.filter(
                    (value): value is string => typeof value === "string",
                  )
                : [];

              return (
                <fieldset className="space-y-2" key={definition.id}>
                  <legend className="text-sm font-medium">
                    {definition.label}
                  </legend>
                  <div className="max-h-40 space-y-2 overflow-y-auto">
                    {definition.options.map((option) => (
                      <label
                        className="flex cursor-pointer items-center gap-2 text-sm"
                        key={option.value}
                      >
                        <Checkbox
                          checked={selectedValues.includes(option.value)}
                          onCheckedChange={(checked) => {
                            const nextSelected = checked
                              ? [...selectedValues, option.value]
                              : selectedValues.filter(
                                  (value) => value !== option.value,
                                );
                            scheduleApply(
                              setFilterValue(
                                draftState,
                                definition.id,
                                nextSelected.length ? nextSelected : undefined,
                              ),
                            );
                          }}
                        />
                        <span>{option.label}</span>
                      </label>
                    ))}
                    {definition.options.length === 0 && (
                      <p className="text-sm text-muted-foreground">
                        No options available.
                      </p>
                    )}
                  </div>
                </fieldset>
              );
            }

            if (definition.type === "single-select") {
              const selectedValue =
                typeof filterValue === "string"
                  ? filterValue
                  : NO_FILTER_VALUE;

              return (
                <div className="space-y-2" key={definition.id}>
                  <label className="text-sm font-medium">
                    {definition.label}
                  </label>
                  <Select
                    onValueChange={(nextValue) => {
                      scheduleApply(
                        setFilterValue(
                          draftState,
                          definition.id,
                          nextValue === NO_FILTER_VALUE || nextValue === null
                            ? undefined
                            : nextValue,
                        ),
                      );
                    }}
                    value={selectedValue}
                  >
                    <SelectTrigger
                      aria-label={definition.label}
                      className="w-full"
                    >
                      <SelectValue
                        placeholder={
                          definition.placeholder ?? `Select ${definition.label}`
                        }
                      />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={NO_FILTER_VALUE}>
                        Any {definition.label.toLowerCase()}
                      </SelectItem>
                      {definition.options.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              );
            }

            const rangeValue = readRangeValue(filterValue);
            return (
              <fieldset className="space-y-2" key={definition.id}>
                <legend className="text-sm font-medium">
                  {definition.label}
                </legend>
                <div className="grid grid-cols-2 gap-2">
                  <Input
                    aria-label={`${definition.label} minimum`}
                    min="0"
                    onChange={(event) => {
                      const min = event.target.value;
                      scheduleApply(
                        setFilterValue(
                          draftState,
                          definition.id,
                          min || rangeValue.max
                            ? {
                                ...(min ? { min } : {}),
                                ...(rangeValue.max
                                  ? { max: rangeValue.max }
                                  : {}),
                              }
                            : undefined,
                        ),
                      );
                    }}
                    placeholder={definition.minPlaceholder ?? "Min"}
                    step="any"
                    type="number"
                    value={rangeValue.min ?? ""}
                  />
                  <Input
                    aria-label={`${definition.label} maximum`}
                    min="0"
                    onChange={(event) => {
                      const max = event.target.value;
                      scheduleApply(
                        setFilterValue(
                          draftState,
                          definition.id,
                          rangeValue.min || max
                            ? {
                                ...(rangeValue.min
                                  ? { min: rangeValue.min }
                                  : {}),
                                ...(max ? { max } : {}),
                              }
                            : undefined,
                        ),
                      );
                    }}
                    placeholder={definition.maxPlaceholder ?? "Max"}
                    step="any"
                    type="number"
                    value={rangeValue.max ?? ""}
                  />
                </div>
                {!isValidRange(rangeValue) && (
                  <p className="text-sm text-destructive">
                    Enter non-negative values with minimum no greater than maximum.
                  </p>
                )}
              </fieldset>
            );
          })}
        </div>

        <div className="flex justify-end">
          <Button
            disabled={hasInvalidRange}
            onClick={() => applyImmediately(draftState)}
            type="button"
          >
            Apply filters
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default DataTableFilters;
