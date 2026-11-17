'use client';

import React, { useState, useMemo } from 'react';
import {
  Search,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Download,
  SlidersHorizontal,
  Check,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { Button } from './Button';
import { Skeleton } from './Skeleton';
import { EmptyState } from './EmptyState';
import { cn } from '../../lib/utils';

export interface DataGridColumn<T> {
  key: string;
  header: string;
  render?: (row: T) => React.ReactNode;
  sortable?: boolean;
  width?: string;
  hideable?: boolean;
}

export type DensityMode = 'compact' | 'normal' | 'spacious';

export interface DataGridProps<T> {
  columns: DataGridColumn<T>[];
  data: T[];
  keyExtractor: (row: T) => string;
  isLoading?: boolean;
  searchable?: boolean;
  searchPlaceholder?: string;
  title?: string;
  subtitle?: string;
  bulkActions?: {
    label: string;
    onClick: (selectedRows: T[]) => void;
    variant?: 'primary' | 'danger' | 'secondary';
  }[];
  rowActions?: {
    label: string;
    onClick: (row: T) => void;
  }[];
  onExportCsv?: () => void;
  pageSize?: number;
  className?: string;
}

export function DataGrid<T extends Record<string, any>>({
  columns,
  data,
  keyExtractor,
  isLoading = false,
  searchable = true,
  searchPlaceholder = 'Filter records...',
  title,
  subtitle,
  bulkActions,
  rowActions,
  onExportCsv,
  pageSize = 10,
  className,
}: DataGridProps<T>) {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortColumn, setSortColumn] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [density, setDensity] = useState<DensityMode>('normal');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [hiddenColumns, setHiddenColumns] = useState<Set<string>>(new Set());
  const [isColumnPickerOpen, setIsColumnPickerOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  // Filter by search query
  const filteredData = useMemo(() => {
    if (!searchQuery.trim()) return data;
    const query = searchQuery.toLowerCase();
    return data.filter((row) =>
      Object.values(row).some(
        (val) => val !== null && val !== undefined && String(val).toLowerCase().includes(query)
      )
    );
  }, [data, searchQuery]);

  // Sort data
  const sortedData = useMemo(() => {
    if (!sortColumn) return filteredData;
    return [...filteredData].sort((a, b) => {
      const valA = a[sortColumn];
      const valB = b[sortColumn];
      if (valA === valB) return 0;
      if (valA === null || valA === undefined) return 1;
      if (valB === null || valB === undefined) return -1;
      const res = valA < valB ? -1 : 1;
      return sortDirection === 'asc' ? res : -res;
    });
  }, [filteredData, sortColumn, sortDirection]);

  // Pagination
  const totalPages = Math.max(1, Math.ceil(sortedData.length / pageSize));
  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return sortedData.slice(start, start + pageSize);
  }, [sortedData, currentPage, pageSize]);

  const handleSort = (key: string) => {
    if (sortColumn === key) {
      if (sortDirection === 'asc') {
        setSortDirection('desc');
      } else {
        setSortColumn(null);
        setSortDirection('asc');
      }
    } else {
      setSortColumn(key);
      setSortDirection('asc');
    }
  };

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedIds(new Set(paginatedData.map(keyExtractor)));
    } else {
      setSelectedIds(new Set());
    }
  };

  const handleSelectRow = (id: string) => {
    const next = new Set(selectedIds);
    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }
    setSelectedIds(next);
  };

  const handleExportCsv = () => {
    if (onExportCsv) {
      onExportCsv();
      return;
    }
    // Default CSV generation
    const activeCols = columns.filter((c) => !hiddenColumns.has(c.key));
    const headerRow = activeCols.map((c) => `"${c.header}"`).join(',');
    const bodyRows = sortedData.map((row) =>
      activeCols.map((c) => `"${String(row[c.key] ?? '').replace(/"/g, '""')}"`).join(',')
    );
    const csvContent = 'data:text/csv;charset=utf-8,' + [headerRow, ...bodyRows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `${title?.toLowerCase().replace(/\s+/g, '_') || 'nexus_data'}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const toggleColumn = (key: string) => {
    const next = new Set(hiddenColumns);
    if (next.has(key)) {
      next.delete(key);
    } else {
      next.add(key);
    }
    setHiddenColumns(next);
  };

  const visibleColumns = columns.filter((c) => !hiddenColumns.has(c.key));
  const isAllSelected =
    paginatedData.length > 0 && paginatedData.every((row) => selectedIds.has(keyExtractor(row)));

  const densityPadding = {
    compact: 'py-2 px-3 text-xs',
    normal: 'py-3 px-4 text-sm',
    spacious: 'py-4 px-5 text-sm',
  }[density];

  if (isLoading) {
    return (
      <div className="space-y-3 p-4 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-card)]">
        <div className="flex justify-between items-center pb-2">
          <Skeleton className="h-6 w-36" />
          <Skeleton className="h-8 w-60" />
        </div>
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-full" />
      </div>
    );
  }

  return (
    <div
      className={cn(
        'rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-card)] shadow-flat overflow-hidden flex flex-col',
        className
      )}
    >
      {/* Table Toolbar */}
      <div className="p-4 border-b border-[var(--border-subtle)] bg-[var(--surface-panel)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          {title && <h3 className="text-sm font-semibold text-[var(--text-primary)]">{title}</h3>}
          {subtitle && <p className="text-2xs text-[var(--text-secondary)]">{subtitle}</p>}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {searchable && (
            <div className="relative flex items-center min-w-[200px] sm:min-w-[240px]">
              <Search className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-[var(--text-muted)]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder={searchPlaceholder}
                className="h-8 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--surface-card)] pl-8 pr-3 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] hover:border-[var(--border-strong)] focus:outline-none focus:ring-1 focus:ring-[var(--accent-primary)]"
              />
            </div>
          )}

          {/* Density Selector */}
          <div className="inline-flex rounded-[var(--radius-sm)] border border-[var(--border-subtle)] p-0.5 bg-[var(--surface-card)]">
            {(['compact', 'normal', 'spacious'] as DensityMode[]).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDensity(d)}
                className={cn(
                  'px-2 py-1 text-2xs font-medium rounded-sm capitalize transition-colors',
                  density === d
                    ? 'bg-[var(--accent-primary)] text-white'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                )}
              >
                {d}
              </button>
            ))}
          </div>

          {/* Column Visibility Menu */}
          <div className="relative">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setIsColumnPickerOpen(!isColumnPickerOpen)}
              leftIcon={<SlidersHorizontal className="h-3.5 w-3.5" />}
            >
              Columns
            </Button>
            {isColumnPickerOpen && (
              <div className="absolute right-0 top-full mt-1.5 z-40 w-44 rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--surface-elevated)] p-2 shadow-popover backdrop-blur-md">
                <p className="text-2xs font-semibold text-[var(--text-muted)] px-2 py-1">Visible Columns</p>
                {columns.map((col) => (
                  <button
                    key={col.key}
                    type="button"
                    onClick={() => toggleColumn(col.key)}
                    className="flex items-center justify-between w-full px-2 py-1.5 text-xs rounded text-left text-[var(--text-primary)] hover:bg-[var(--surface-card-hover)]"
                  >
                    <span>{col.header}</span>
                    {!hiddenColumns.has(col.key) && <Check className="h-3.5 w-3.5 text-[var(--accent-primary)]" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* CSV Export */}
          <Button
            variant="secondary"
            size="sm"
            onClick={handleExportCsv}
            leftIcon={<Download className="h-3.5 w-3.5" />}
          >
            Export
          </Button>
        </div>
      </div>

      {/* Bulk Action Header when rows are selected */}
      {selectedIds.size > 0 && bulkActions && (
        <div className="bg-[var(--accent-surface)] border-b border-[var(--accent-primary)]/30 px-4 py-2 flex items-center justify-between">
          <span className="text-xs font-medium text-[var(--accent-primary)]">
            {selectedIds.size} {selectedIds.size === 1 ? 'row' : 'rows'} selected
          </span>
          <div className="flex items-center gap-2">
            {bulkActions.map((action, i) => (
              <Button
                key={i}
                variant={action.variant || 'secondary'}
                size="xs"
                onClick={() => {
                  const selectedRows = data.filter((row) => selectedIds.has(keyExtractor(row)));
                  action.onClick(selectedRows);
                }}
              >
                {action.label}
              </Button>
            ))}
          </div>
        </div>
      )}

      {/* Main Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[var(--border-subtle)] bg-[var(--surface-panel)]/50 select-none">
              <th className="py-3 px-4 w-10">
                <input
                  type="checkbox"
                  checked={isAllSelected}
                  onChange={handleSelectAll}
                  aria-label="Select all rows"
                  className="rounded border-[var(--border-strong)] bg-[var(--surface-card)] accent-[var(--accent-primary)]"
                />
              </th>
              {visibleColumns.map((col) => (
                <th
                  key={col.key}
                  style={{ width: col.width }}
                  onClick={() => col.sortable !== false && handleSort(col.key)}
                  className={cn(
                    'py-3 px-4 text-2xs font-semibold uppercase tracking-wider text-[var(--text-muted)]',
                    col.sortable !== false && 'cursor-pointer hover:text-[var(--text-primary)]'
                  )}
                >
                  <div className="flex items-center gap-1.5">
                    <span>{col.header}</span>
                    {col.sortable !== false && (
                      <span className="text-[var(--text-muted)]">
                        {sortColumn === col.key ? (
                          sortDirection === 'asc' ? (
                            <ArrowUp className="h-3 w-3 text-[var(--accent-primary)]" />
                          ) : (
                            <ArrowDown className="h-3 w-3 text-[var(--accent-primary)]" />
                          )
                        ) : (
                          <ArrowUpDown className="h-3 w-3 opacity-40 hover:opacity-100" />
                        )}
                      </span>
                    )}
                  </div>
                </th>
              ))}
              {rowActions && <th className="py-3 px-4 w-12 text-right">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)]">
            {paginatedData.length === 0 ? (
              <tr>
                <td colSpan={visibleColumns.length + (rowActions ? 2 : 1)} className="py-12">
                  <EmptyState
                    title="No records found"
                    message="Try adjusting your filters or search criteria."
                  />
                </td>
              </tr>
            ) : (
              paginatedData.map((row) => {
                const rowId = keyExtractor(row);
                const isSelected = selectedIds.has(rowId);

                return (
                  <tr
                    key={rowId}
                    className={cn(
                      'transition-colors hover:bg-[var(--surface-card-hover)]',
                      isSelected && 'bg-[var(--accent-surface)]'
                    )}
                  >
                    <td className="py-2.5 px-4">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => handleSelectRow(rowId)}
                        aria-label={`Select row ${rowId}`}
                        className="rounded border-[var(--border-strong)] bg-[var(--surface-card)] accent-[var(--accent-primary)]"
                      />
                    </td>
                    {visibleColumns.map((col) => (
                      <td key={col.key} className={cn(densityPadding, 'text-[var(--text-primary)]')}>
                        {col.render ? col.render(row) : (row[col.key] as React.ReactNode)}
                      </td>
                    ))}
                    {rowActions && (
                      <td className="py-2.5 px-4 text-right">
                        <div className="inline-flex items-center gap-1">
                          {rowActions.map((ra, idx) => (
                            <Button
                              key={idx}
                              variant="ghost"
                              size="xs"
                              onClick={() => ra.onClick(row)}
                            >
                              {ra.label}
                            </Button>
                          ))}
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      {totalPages > 1 && (
        <div className="p-3 border-t border-[var(--border-subtle)] bg-[var(--surface-panel)] flex items-center justify-between text-xs text-[var(--text-secondary)]">
          <div>
            Showing {(currentPage - 1) * pageSize + 1} to{' '}
            {Math.min(currentPage * pageSize, sortedData.length)} of {sortedData.length} entries
          </div>
          <div className="flex items-center gap-1">
            <Button
              variant="secondary"
              size="xs"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              aria-label="Previous page"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </Button>
            <span className="px-2 text-xs font-medium text-[var(--text-primary)]">
              {currentPage} / {totalPages}
            </span>
            <Button
              variant="secondary"
              size="xs"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              aria-label="Next page"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
