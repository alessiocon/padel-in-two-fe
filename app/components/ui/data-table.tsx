import { useMemo, useState, type Key, type ReactNode } from "react";
import {
  columnVisibilityFeature,
  createSortedRowModel,
  rowPaginationFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_basic,
  sortFn_datetime,
  sortFn_text,
  tableFeatures,
  useTable,
  type ColumnDef,
  type ColumnVisibilityState,
  type RowData,
  type SortingState,
} from "@tanstack/react-table";
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, Loader2, RotateCcw, X } from "lucide-react";
import { cn } from "~/lib/utils";
import { Button } from "./button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./table";

interface DataTableColumnMeta {
  width?: string;
  headerClassName?: string;
  cellClassName?: string;
}

export const dataTableFeatures = tableFeatures({
  columnVisibilityFeature,
  rowPaginationFeature,
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns: {
    alphanumeric: sortFn_alphanumeric,
    basic: sortFn_basic,
    datetime: sortFn_datetime,
    text: sortFn_text,
  },
  columnMeta: {} as DataTableColumnMeta,
});

export type DataTableFeatures = typeof dataTableFeatures;
export type DataTableColumn<T extends RowData> = ColumnDef<DataTableFeatures, T>;

export interface DataTablePagination {
  total: number;
  skip: number;
  take: number;
  onChange: (skip: number, take: number) => void;
  pageSizes?: readonly number[];
}

export interface DataTableProps<T extends RowData> {
  data: readonly T[];
  columns: readonly DataTableColumn<T>[];
  getRowKey: (row: T) => Key;
  isLoading?: boolean;
  loadingMessage?: ReactNode;
  emptyMessage?: ReactNode;
  toolbar?: ReactNode;
  pagination?: DataTablePagination;
  fallbackCompare?: (first: T, second: T) => number;
  className?: string;
  tableClassName?: string;
  columnVisibility?: ColumnVisibilityState;
}

export function DataTable<T extends RowData>({
  data,
  columns,
  getRowKey,
  isLoading = false,
  loadingMessage = "Caricamento...",
  emptyMessage = "Nessun risultato trovato.",
  toolbar,
  pagination,
  fallbackCompare,
  className,
  tableClassName,
  columnVisibility = {},
}: DataTableProps<T>) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const tableData = useMemo(() => fallbackCompare ? [...data].sort(fallbackCompare) : [...data], [data, fallbackCompare]);
  const pageSize = pagination ? Math.max(1, pagination.take) : 1;
  const paginationState = {
    pageIndex: pagination ? Math.floor(pagination.skip / pageSize) : 0,
    pageSize,
  };
  const table = useTable({
    features: dataTableFeatures,
    data: tableData,
    columns,
    getRowId: (row) => String(getRowKey(row)),
    onSortingChange: setSorting,
    enableMultiSort: true,
    enableSortingRemoval: false,
    manualPagination: true,
    rowCount: pagination?.total ?? data.length,
    autoResetPageIndex: false,
    onPaginationChange: (updater) => {
      if (!pagination) return;
      const next = typeof updater === "function" ? updater(paginationState) : updater;
      pagination.onChange(next.pageIndex * next.pageSize, next.pageSize);
    },
    state: { sorting, columnVisibility, pagination: paginationState },
  });
  const visibleColumns = table.getVisibleLeafColumns();
  const rows = table.getRowModel().rows;
  const canSort = visibleColumns.some((column) => column.getCanSort());
  const pageCount = Math.max(1, table.getPageCount());
  const currentPage = paginationState.pageIndex + 1;
  const pageSizes = pagination
    ? [...new Set([...(pagination.pageSizes ?? [10, 25, 50]), pageSize])].filter((size) => size > 0).sort((first, second) => first - second)
    : [];

  return (
    <section className={cn("min-w-0 border border-border bg-card", className)}>
      {(toolbar || canSort) && (
        <div className="my-3 flex flex-wrap items-end gap-3 p-4">
          {toolbar}
          {canSort && (
            <Button
              type="button"
              variant="outline"
              size="icon"
              disabled={sorting.length === 0}
              onClick={() => table.resetSorting(true)}
              aria-label="Azzera ordinamento"
              title="Azzera ordinamento"
            >
              <RotateCcw aria-hidden="true" />
            </Button>
          )}
        </div>
      )}

      <Table className={cn("table-fixed", tableClassName)}>
        <colgroup>
          {visibleColumns.map((column) => <col key={column.id} style={{ width: column.columnDef.meta?.width }} />)}
        </colgroup>
        <TableHeader className="bg-foreground/80 text-background">
          {table.getHeaderGroups().map((headerGroup) => <TableRow key={headerGroup.id}>
            {headerGroup.headers.map((header) => {
              const column = header.column;
              const sortIndex = column.getSortIndex();
              const direction = column.getIsSorted();
              const DirectionIcon = direction === "desc" ? ArrowDown : ArrowUp;
              const label = typeof column.columnDef.header === "string" ? column.columnDef.header : column.id;

              return (
                <TableHead
                  key={header.id}
                  scope="col"
                  colSpan={header.colSpan}
                  className={cn("!h-9 !px-2 !py-1 text-white", column.columnDef.meta?.headerClassName)}
                  aria-sort={direction && sortIndex === 0
                    ? (direction === "asc" ? "ascending" : "descending")
                    : undefined}
                >
                  {header.isPlaceholder ? null : column.getCanSort() && !column.columns.length ? (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        className="inline-flex items-center gap-1 font-medium uppercase text-white focus-visible:outline focus-visible:outline-2"
                        onClick={() => column.toggleSorting(direction === "asc", true)}
                        aria-label={`Ordina per ${label}${direction ? `, priorita ${sortIndex + 1}, ${direction === "asc" ? "crescente" : "decrescente"}` : ""}`}
                      >
                        <table.FlexRender header={header} />
                        <span className="inline-flex w-6 shrink-0 items-center gap-0.5" aria-hidden="true">
                          {direction && <><DirectionIcon className="h-4 w-4" />{sortIndex + 1}</>}
                        </span>
                      </button>
                      {direction && (
                        <Button
                          type="button"
                          variant="destructive"
                          size="icon-xs"
                          onClick={() => column.clearSorting()}
                          aria-label={`Rimuovi ordinamento per ${label}`}
                          title={`Rimuovi ordinamento per ${label}`}
                        >
                          <X aria-hidden="true" />
                        </Button>
                      )}
                    </div>
                  ) : <table.FlexRender header={header} />}
                </TableHead>
              );
            })}
          </TableRow>)}
        </TableHeader>
        <TableBody className="[&_tr:hover]:bg-primary/10" aria-busy={isLoading}>
          {isLoading || rows.length === 0 ? (
            <TableRow>
              <TableCell colSpan={Math.max(1, visibleColumns.length)} className="h-56 whitespace-normal text-center text-sm text-muted-foreground">
                {isLoading ? (
                  <span className="inline-flex items-center gap-2" role="status">
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />{loadingMessage}
                  </span>
                ) : emptyMessage}
              </TableCell>
            </TableRow>
          ) : rows.map((row) => (
            <TableRow key={row.id}>
              {row.getVisibleCells().map((cell) => (
                <TableCell
                  key={cell.id}
                  className={cell.column.columnDef.meta?.cellClassName}
                >
                  <table.FlexRender cell={cell} />
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {pagination && (
        <div className="grid grid-cols-2 items-center gap-3 border-t border-border bg-foreground/80 p-2 text-sm text-background">
          <label className="flex items-center gap-2">
            <span className="hidden md:inline">Elementi per pagina</span>
            <select
              value={pageSize}
              onChange={(event) => table.setPagination({ pageIndex: 0, pageSize: Number(event.target.value) })}
              className="border border-input bg-card px-2 text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/30"
              aria-label="Elementi per pagina"
            >
              {pageSizes.map((size) => <option key={size} value={size}>{size}</option>)}
            </select>
          </label>
          <div className="flex items-center justify-end gap-3">
            <Button
              type="button" variant="outline" size="icon-xs"
              disabled={!table.getCanPreviousPage() || isLoading}
              onClick={() => table.previousPage()}
              aria-label="Pagina precedente" title="Pagina precedente"
            >
              <ChevronLeft aria-hidden="true" />
            </Button>
            <span className="whitespace-nowrap text-xs">{currentPage} di {pageCount}</span>
            <Button
              type="button" variant="outline" size="icon-xs"
              disabled={!table.getCanNextPage() || isLoading}
              onClick={() => table.nextPage()}
              aria-label="Pagina successiva" title="Pagina successiva"
            >
              <ChevronRight aria-hidden="true" />
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}