import {
    ArrowDown,
    ArrowUp,
    ArrowUpDown,
    ChevronFirst,
    ChevronLast,
    ChevronLeft,
    ChevronRight,
    Columns3,
    Database,
    LoaderCircle,
    RotateCcw,
    Search,
    SearchX,
    TriangleAlert,
    X,
} from 'lucide-react';
import { Component, useEffect, useMemo, useState, type PropsWithChildren, type ReactNode } from 'react';
import { cn } from 'cn';

import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

export type DataTableColumn<T> = {
    id: string;
    label: string;
    header: ReactNode;
    cell: (row: T) => ReactNode;
    skeleton?: ReactNode;
    sortValue?: (row: T) => string | number | Date | null | undefined;
    align?: 'left' | 'center' | 'right';
    className?: string;
    headerClassName?: string;
    hideable?: boolean;
    defaultHidden?: boolean;
};

type SortState = {
    id: string;
    direction: 'asc' | 'desc';
} | null;

type DataTableProps<T> = {
    data: T[];
    columns: DataTableColumn<T>[];
    getRowId: (row: T) => string | number;
    getSearchText?: (row: T) => string;
    getRowLabel?: (row: T) => string;
    searchPlaceholder?: string;
    searchLabel?: string;
    itemLabel?: string;
    selectable?: boolean;
    loading?: boolean;
    initialPageSize?: number;
    pageSizeOptions?: number[];
    emptyTitle?: string;
    emptyDescription?: string;
    noResultsTitle?: string;
    noResultsDescription?: (query: string) => ReactNode;
    resetSearchLabel?: string;
    className?: string;
};

function alignClass(align?: DataTableColumn<unknown>['align']) {
    if (align === 'right') {
        return 'text-right';
    }

    if (align === 'center') {
        return 'text-center';
    }

    return undefined;
}

function compareValues(
    left: string | number | Date | null | undefined,
    right: string | number | Date | null | undefined,
) {
    if (left == null && right == null) {
        return 0;
    }

    if (left == null) {
        return 1;
    }

    if (right == null) {
        return -1;
    }

    if (left instanceof Date && right instanceof Date) {
        return left.getTime() - right.getTime();
    }

    if (typeof left === 'number' && typeof right === 'number') {
        return left - right;
    }

    return String(left).localeCompare(String(right), 'id-ID', { sensitivity: 'base', numeric: true });
}

export default function DataTable<T>({
    data,
    columns,
    getRowId,
    getSearchText,
    getRowLabel,
    searchPlaceholder = 'Cari...',
    searchLabel = 'Cari data',
    itemLabel = 'baris',
    selectable = false,
    loading = false,
    initialPageSize = 10,
    pageSizeOptions = [10, 25, 50, 100],
    emptyTitle = 'Belum ada data',
    emptyDescription = 'Data yang ditambahkan akan tampil di sini.',
    noResultsTitle = 'Data tidak ditemukan',
    noResultsDescription,
    resetSearchLabel = 'Reset pencarian',
    className,
}: DataTableProps<T>) {
    const [searchInput, setSearchInput] = useState('');
    const [query, setQuery] = useState('');
    const [sort, setSort] = useState<SortState>(null);
    const [hiddenColumns, setHiddenColumns] = useState<Record<string, boolean>>(() =>
        Object.fromEntries(columns.filter((column) => column.defaultHidden).map((column) => [column.id, true])),
    );
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(initialPageSize);
    const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set());

    const canSearch = typeof getSearchText === 'function';
    const isSearchPending = searchInput.trim() !== query;

    useEffect(() => {
        const next = searchInput.trim();

        if (next === query) {
            return;
        }

        const timeout = window.setTimeout(() => {
            setQuery(next);
            setPage(1);
        }, 200);

        return () => window.clearTimeout(timeout);
    }, [searchInput, query]);

    const filtered = useMemo(() => {
        if (!getSearchText || !query) {
            return data;
        }

        const needle = query.toLocaleLowerCase('id-ID');

        return data.filter((row) => getSearchText(row).toLocaleLowerCase('id-ID').includes(needle));
    }, [data, getSearchText, query]);

    const sorted = useMemo(() => {
        if (!sort) {
            return filtered;
        }

        const column = columns.find((item) => item.id === sort.id);
        if (!column?.sortValue) {
            return filtered;
        }

        const sortValue = column.sortValue;
        const direction = sort.direction === 'asc' ? 1 : -1;

        return [...filtered].sort(
            (leftRow, rightRow) => compareValues(sortValue(leftRow), sortValue(rightRow)) * direction,
        );
    }, [columns, filtered, sort]);

    const visibleColumns = columns.filter((column) => !hiddenColumns[column.id]);
    const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
    const currentPage = Math.min(page, totalPages);
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = Math.min(startIndex + pageSize, sorted.length);
    const pagedRows = sorted.slice(startIndex, endIndex);
    const pageIds = pagedRows.map((row) => String(getRowId(row)));
    const allPageSelected = pageIds.length > 0 && pageIds.every((id) => selectedIds.has(id));
    const somePageSelected = !allPageSelected && pageIds.some((id) => selectedIds.has(id));
    const selectedCount = data.reduce((count, row) => (selectedIds.has(String(getRowId(row))) ? count + 1 : count), 0);
    const columnCount = visibleColumns.length + (selectable ? 1 : 0);
    const hasQuery = query.length > 0;
    const rowLabel = (row: T) => (getRowLabel ? getRowLabel(row) : 'baris');
    const skeletonRowCount = loading ? (pagedRows.length > 0 ? pagedRows.length : Math.min(pageSize, 5)) : 0;

    function handleSearchChange(value: string) {
        setSearchInput(value);

        if (value.trim() === '') {
            setQuery('');
            setPage(1);
        }
    }

    function clearSearch() {
        setSearchInput('');
        setQuery('');
        setPage(1);
    }

    function toggleSort(column: DataTableColumn<T>) {
        if (!column.sortValue) {
            return;
        }

        setSort((current) => {
            if (!current || current.id !== column.id) {
                return { id: column.id, direction: 'asc' };
            }

            if (current.direction === 'asc') {
                return { id: column.id, direction: 'desc' };
            }

            return null;
        });
        setPage(1);
    }

    function setColumnVisible(column: DataTableColumn<T>, visible: boolean) {
        if (column.hideable === false) {
            return;
        }

        setHiddenColumns((current) => ({ ...current, [column.id]: !visible }));

        if (!visible && sort?.id === column.id) {
            setSort(null);
            setPage(1);
        }
    }

    function toggleRow(id: string, checked: boolean) {
        setSelectedIds((current) => {
            const next = new Set(current);

            if (checked) {
                next.add(id);
            } else {
                next.delete(id);
            }

            return next;
        });
    }

    function toggleAllPage(checked: boolean) {
        setSelectedIds((current) => {
            const next = new Set(current);

            for (const id of pageIds) {
                if (checked) {
                    next.add(id);
                } else {
                    next.delete(id);
                }
            }

            return next;
        });
    }

    function clearSelection() {
        setSelectedIds(new Set());
    }

    return (
        <div className={cn('space-y-4', className)} aria-busy={loading}>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                {canSearch && (
                    <div className="relative w-full sm:max-w-sm sm:min-w-[200px] sm:flex-1">
                        <Search
                            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                            aria-hidden="true"
                        />
                        <Input
                            type="search"
                            value={searchInput}
                            onChange={(event) => handleSearchChange(event.target.value)}
                            onKeyDown={(event) => {
                                if (event.key === 'Escape' && searchInput) {
                                    clearSearch();
                                }
                            }}
                            placeholder={searchPlaceholder}
                            aria-label={searchLabel}
                            className="h-9 pr-16 pl-9 [&::-webkit-search-cancel-button]:hidden"
                        />
                        <div className="absolute inset-y-0 right-1.5 flex items-center gap-0.5">
                            {isSearchPending && (
                                <LoaderCircle
                                    className="size-4 animate-spin text-muted-foreground"
                                    aria-hidden="true"
                                />
                            )}
                            {searchInput && (
                                <button
                                    type="button"
                                    onClick={clearSearch}
                                    aria-label="Hapus pencarian"
                                    title="Hapus pencarian"
                                    className="inline-flex size-7 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/40 active:scale-95"
                                >
                                    <X className="size-4" aria-hidden="true" />
                                </button>
                            )}
                        </div>
                    </div>
                )}

                <div className="flex flex-wrap items-center gap-2 sm:ml-auto">
                    {selectable && selectedCount > 0 && (
                        <div
                            role="status"
                            aria-live="polite"
                            className="flex items-center gap-1.5 rounded-lg border border-border/80 bg-muted/40 px-2.5 py-1.5 text-xs font-medium text-muted-foreground"
                        >
                            <span className="text-foreground tabular-nums">{selectedCount}</span>
                            {itemLabel} dipilih
                            <button
                                type="button"
                                onClick={clearSelection}
                                aria-label="Bersihkan pilihan"
                                title="Bersihkan pilihan"
                                className="ml-0.5 inline-flex size-5 cursor-pointer items-center justify-center rounded-md transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/40 active:scale-95"
                            >
                                <X className="size-3.5" aria-hidden="true" />
                            </button>
                        </div>
                    )}

                    <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground whitespace-nowrap">
                            <span className="sm:hidden">Baris</span>
                            <span className="hidden sm:inline">Baris per halaman</span>
                        </span>
                        <Select
                            value={String(pageSize)}
                            onValueChange={(value) => {
                                setPageSize(Number(value));
                                setPage(1);
                            }}
                            disabled={loading}
                        >
                            <SelectTrigger
                                className="h-9 w-[76px] text-xs"
                                aria-label="Baris per halaman"
                                title="Baris per halaman"
                            >
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {pageSizeOptions.map((option) => (
                                    <SelectItem key={option} value={String(option)}>
                                        {option}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                className="h-9"
                                aria-label="Atur kolom yang ditampilkan"
                            >
                                <Columns3 aria-hidden="true" /> Columns
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-44">
                            <DropdownMenuLabel>Tampilkan kolom</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            {columns.map((column) => (
                                <DropdownMenuCheckboxItem
                                    key={column.id}
                                    checked={!hiddenColumns[column.id]}
                                    disabled={column.hideable === false}
                                    onCheckedChange={(checked) => setColumnVisible(column, checked === true)}
                                    onSelect={(event) => event.preventDefault()}
                                >
                                    {column.label}
                                </DropdownMenuCheckboxItem>
                            ))}
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>

            <div className="overflow-hidden rounded-lg border border-border/80">
                <Table className="min-w-[720px]">
                    <TableCaption className="sr-only">Daftar {itemLabel}</TableCaption>
                    <TableHeader className="bg-muted/40">
                        <TableRow>
                            {selectable && (
                                <TableHead className="w-10">
                                    <Checkbox
                                        checked={allPageSelected ? true : somePageSelected ? 'indeterminate' : false}
                                        onCheckedChange={(checked) => toggleAllPage(checked === true)}
                                        disabled={loading || pagedRows.length === 0}
                                        aria-label={`Pilih semua ${itemLabel} di halaman ini`}
                                    />
                                </TableHead>
                            )}
                            {visibleColumns.map((column) => {
                                const activeDirection = sort?.id === column.id ? sort.direction : null;

                                return (
                                    <TableHead
                                        key={column.id}
                                        aria-sort={
                                            column.sortValue
                                                ? activeDirection === 'asc'
                                                    ? 'ascending'
                                                    : activeDirection === 'desc'
                                                      ? 'descending'
                                                      : 'none'
                                                : undefined
                                        }
                                        className={cn(alignClass(column.align), column.headerClassName)}
                                    >
                                        {column.sortValue ? (
                                            <button
                                                type="button"
                                                onClick={() => toggleSort(column)}
                                                aria-label={`Urutkan berdasarkan ${column.label}${
                                                    activeDirection === 'asc'
                                                        ? ', saat ini menaik'
                                                        : activeDirection === 'desc'
                                                          ? ', saat ini menurun'
                                                          : ''
                                                }`}
                                                className={cn(
                                                    'inline-flex cursor-pointer items-center gap-1.5 rounded-md text-xs font-medium tracking-wider uppercase transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/40',
                                                    activeDirection ? 'text-foreground' : 'text-muted-foreground',
                                                    column.align === 'right' && 'flex-row-reverse',
                                                )}
                                            >
                                                {column.header}
                                                {activeDirection === 'asc' ? (
                                                    <ArrowUp className="size-3.5" aria-hidden="true" />
                                                ) : activeDirection === 'desc' ? (
                                                    <ArrowDown className="size-3.5" aria-hidden="true" />
                                                ) : (
                                                    <ArrowUpDown className="size-3.5 opacity-60" aria-hidden="true" />
                                                )}
                                            </button>
                                        ) : (
                                            column.header
                                        )}
                                    </TableHead>
                                );
                            })}
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {skeletonRowCount > 0 &&
                            Array.from({ length: skeletonRowCount }).map((_, rowIndex) => (
                                <TableRow key={`skeleton-${rowIndex}`} className="hover:bg-transparent">
                                    {selectable && (
                                        <TableCell className="w-10">
                                            <Skeleton className="size-4 rounded-[4px]" />
                                        </TableCell>
                                    )}
                                    {visibleColumns.map((column) => (
                                        <TableCell
                                            key={column.id}
                                            className={cn('py-3.5', alignClass(column.align), column.className)}
                                        >
                                            {column.skeleton ?? <Skeleton className="h-4 w-24" />}
                                        </TableCell>
                                    ))}
                                </TableRow>
                            ))}

                        {!loading &&
                            pagedRows.map((row) => {
                                const id = String(getRowId(row));
                                const selected = selectedIds.has(id);

                                return (
                                    <TableRow key={id} data-state={selected ? 'selected' : undefined}>
                                        {selectable && (
                                            <TableCell className="w-10">
                                                <Checkbox
                                                    checked={selected}
                                                    onCheckedChange={(checked) => toggleRow(id, checked === true)}
                                                    disabled={loading}
                                                    aria-label={`Pilih ${rowLabel(row)}`}
                                                />
                                            </TableCell>
                                        )}
                                        {visibleColumns.map((column) => (
                                            <TableCell
                                                key={column.id}
                                                className={cn(alignClass(column.align), column.className)}
                                            >
                                                {column.cell(row)}
                                            </TableCell>
                                        ))}
                                    </TableRow>
                                );
                            })}

                        {!loading && sorted.length === 0 && (
                            <TableRow className="hover:bg-transparent">
                                <TableCell colSpan={columnCount} className="h-64 px-6 text-center whitespace-normal">
                                    <div className="mx-auto flex max-w-sm flex-col items-center gap-2">
                                        <div className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
                                            {data.length === 0 ? (
                                                <Database className="size-5" aria-hidden="true" />
                                            ) : (
                                                <SearchX className="size-5" aria-hidden="true" />
                                            )}
                                        </div>
                                        <p className="mt-1 text-sm font-medium text-foreground">
                                            {data.length === 0 ? emptyTitle : noResultsTitle}
                                        </p>
                                        <p className="text-sm leading-relaxed text-muted-foreground">
                                            {data.length === 0 ? (
                                                emptyDescription
                                            ) : noResultsDescription ? (
                                                noResultsDescription(query)
                                            ) : (
                                                <>
                                                    Tidak ada hasil untuk{' '}
                                                    <span className="font-medium text-foreground">“{query}”</span>. Coba
                                                    kata kunci lain.
                                                </>
                                            )}
                                        </p>
                                        {data.length > 0 && hasQuery && (
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                className="mt-2"
                                                onClick={clearSearch}
                                            >
                                                <RotateCcw aria-hidden="true" /> {resetSearchLabel}
                                            </Button>
                                        )}
                                    </div>
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>

                <div className="flex flex-col gap-3 border-t border-border/70 bg-muted/20 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                    <div
                        role="status"
                        aria-live="polite"
                        className="flex items-center gap-2 text-xs text-muted-foreground"
                    >
                        {loading && <LoaderCircle className="size-3.5 animate-spin" aria-hidden="true" />}
                        <span>
                            {loading
                                ? `Memuat ${itemLabel}...`
                                : sorted.length === 0
                                  ? `Tidak ada ${itemLabel} untuk ditampilkan`
                                  : `Menampilkan ${startIndex + 1}–${endIndex} dari ${sorted.length} ${itemLabel}${
                                        hasQuery ? ` (difilter dari ${data.length} total)` : ''
                                    }`}
                        </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                        <div className="flex items-center gap-1.5">
                            <span
                                aria-live="polite"
                                className="min-w-[112px] text-center text-xs font-medium text-muted-foreground tabular-nums"
                            >
                                Halaman {currentPage} dari {totalPages}
                            </span>
                            <div className="flex items-center gap-1">
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="icon-sm"
                                            disabled={loading || currentPage <= 1}
                                            onClick={() => setPage(1)}
                                            aria-label="Halaman pertama"
                                        >
                                            <ChevronFirst className="size-4" aria-hidden="true" />
                                        </Button>
                                    </TooltipTrigger>
                                    <TooltipContent side="top">Halaman pertama</TooltipContent>
                                </Tooltip>
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="icon-sm"
                                            disabled={loading || currentPage <= 1}
                                            onClick={() => setPage(Math.max(1, currentPage - 1))}
                                            aria-label="Halaman sebelumnya"
                                        >
                                            <ChevronLeft className="size-4" aria-hidden="true" />
                                        </Button>
                                    </TooltipTrigger>
                                    <TooltipContent side="top">Halaman sebelumnya</TooltipContent>
                                </Tooltip>
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="icon-sm"
                                            disabled={loading || currentPage >= totalPages}
                                            onClick={() => setPage(Math.min(totalPages, currentPage + 1))}
                                            aria-label="Halaman berikutnya"
                                        >
                                            <ChevronRight className="size-4" aria-hidden="true" />
                                        </Button>
                                    </TooltipTrigger>
                                    <TooltipContent side="top">Halaman berikutnya</TooltipContent>
                                </Tooltip>
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="icon-sm"
                                            disabled={loading || currentPage >= totalPages}
                                            onClick={() => setPage(totalPages)}
                                            aria-label="Halaman terakhir"
                                        >
                                            <ChevronLast className="size-4" aria-hidden="true" />
                                        </Button>
                                    </TooltipTrigger>
                                    <TooltipContent side="top">Halaman terakhir</TooltipContent>
                                </Tooltip>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

type DataTableErrorBoundaryProps = PropsWithChildren<{
    title?: string;
    description?: string;
    actionLabel?: string;
}>;

type DataTableErrorBoundaryState = {
    hasError: boolean;
};

export class DataTableErrorBoundary extends Component<DataTableErrorBoundaryProps, DataTableErrorBoundaryState> {
    state: DataTableErrorBoundaryState = { hasError: false };

    static getDerivedStateFromError(): DataTableErrorBoundaryState {
        return { hasError: true };
    }

    render() {
        if (this.state.hasError) {
            return (
                <div
                    role="alert"
                    className="flex flex-col items-center justify-center gap-2 rounded-lg border border-border/80 bg-muted/20 px-6 py-12 text-center"
                >
                    <div className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
                        <TriangleAlert className="size-5" aria-hidden="true" />
                    </div>
                    <p className="mt-1 text-sm font-medium text-foreground">
                        {this.props.title ?? 'Gagal menampilkan data'}
                    </p>
                    <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
                        {this.props.description ?? 'Terjadi kesalahan saat memuat tabel. Silakan muat ulang halaman.'}
                    </p>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="mt-2"
                        onClick={() => window.location.reload()}
                    >
                        <RotateCcw aria-hidden="true" /> {this.props.actionLabel ?? 'Muat ulang'}
                    </Button>
                </div>
            );
        }

        return this.props.children;
    }
}
