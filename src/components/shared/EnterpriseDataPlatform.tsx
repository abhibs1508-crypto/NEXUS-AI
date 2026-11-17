'use client';

import React, { useState, useMemo, useEffect } from 'react';
import {
  Search,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Download,
  Bookmark,
  Layers,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { Button } from './Button';
import { Skeleton } from './Skeleton';
import { EmptyState } from './EmptyState';
import { cn } from '../../lib/utils';

export interface DataColumn<T> {
  key: string;
  header: string;
  render?: (row: T) => React.ReactNode;
  sortable?: boolean;
  width?: string;
  pinned?: boolean;
}

export interface SavedView<T> {
  id: string;
  name: string;
  filterFn?: (row: T) => boolean;
}

export interface EnterpriseDataPlatformProps<T> {
  title: string;
  subtitle?: string;
  columns: DataColumn<T>[];
  data: T[];
  keyExtractor: (row: T) => string;
  groupByKey?: string;
  savedViews?: SavedView<T>[];
  searchPlaceholder?: string;
  isLoading?: boolean;
  rowActions?: {
    label: string;
    onClick: (row: T) => void;
  }[];
  bulkActions?: {
    label: string;
    onClick: (rows: T[]) => void;
    variant?: 'primary' | 'danger' | 'secondary';
  }[];
  onExportCsv?: () => void;
  pageSize?: number;
  className?: string;
}

export function EnterpriseDataPlatform<T extends Record<string, any>>({
  title,
  subtitle,
  columns,
  data,
  keyExtractor,
  groupByKey,
  savedViews = [
    { id: 'view-all', name: 'All Records' },
    { id: 'view-at-risk', name: 'At-Risk Signals', filterFn: (r) => Boolean(r.status === 'at_risk' || r.flightRisk || r.isAtRisk) },
    { id: 'view-high-perf', name: 'High Performers', filterFn: (r) => Boolean(r.performanceScore && r.performanceScore >= 95) },
  ],
  searchPlaceholder = 'Filter records or press ⌘F...',
  isLoading = false,
  rowActions,
  bulkActions,
  onExportCsv,
  pageSize = 10,
  className,
}: EnterpriseDataPlatformProps<T>) {
  const [activeViewId, setActiveViewId] = useState<string>(savedViews[0]?.id || 'view-all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortColumn, setSortColumn] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [isGrouped, setIsGrouped] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const searchInputRef = React.useRef<HTMLInputElement | null>(null);

  // Keyboard shortcut listener (Cmd+F / Ctrl+F focus search)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'f') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Filter based on active saved view
  const viewFilteredData = useMemo(() => {
    const activeView = savedViews.find((v) => v.id === activeViewId);
    if (activeView && activeView.filterFn) {
      return data.filter(activeView.filterFn);
    }
    return data;
  }, [data, activeViewId, savedViews]);

  // Search filter
  const searchedData = useMemo(() => {
    if (!searchQuery.trim()) return viewFilteredData;
    const q = searchQuery.toLowerCase();
    return viewFilteredData.filter((row) =>
      Object.values(row).some(
        (val) => val !== null && val !== undefined && String(val).toLowerCase().includes(q)
      )
    );
  }, [viewFilteredData, searchQuery]);

  // Sort
  const sortedData = useMemo(() => {
    if (!sortColumn) return searchedData;
    return [...searchedData].sort((a, b) => {
      const valA = a[sortColumn];
      const valB = b[sortColumn];
      if (valA === valB) return 0;
      if (valA === null || valA === undefined) return 1;
      if (valB === null || valB === undefined) return -1;
      const res = valA < valB ? -1 : 1;
      return sortDirection === 'asc' ? res : -res;
    });
  }, [searchedData, sortColumn, sortDirection]);

  // Pagination
  const totalPages = Math.max(1, Math.ceil(sortedData.length / pageSize));
  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return sortedData.slice(start, start + pageSize);
  }, [sortedData, currentPage, pageSize]);

  const handleSort = (key: string) => {
    if (sortColumn === key) {
      if (sortDirection === 'asc') setSortDirection('desc');
      else {
        setSortColumn(null);
        setSortDirection('asc');
      }
    } else {
      setSortColumn(key);
      setSortDirection('asc');
    }
  };

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) setSelectedIds(new Set(paginatedData.map(keyExtractor)));
    else setSelectedIds(new Set());
  };

  const handleSelectRow = (id: string) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedIds(next);
  };

  const handleExportCsv = () => {
    if (onExportCsv) {
      onExportCsv();
      return;
    }
    const headerRow = columns.map((c) => `"${c.header}"`).join(',');
    const bodyRows = sortedData.map((row) =>
      columns.map((c) => `"${String(row[c.key] ?? '').replace(/"/g, '""')}"`).join(',')
    );
    const csvContent = 'data:text/csv;charset=utf-8,' + [headerRow, ...bodyRows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `${title.toLowerCase().replace(/\s+/g, '_')}_export.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (isLoading) {
    return (
      <div className="space-y-3 p-5 rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--surface-panel)]">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-full" />
      </div>
    );
  }

  return (
    <div
      className={cn(
        'rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--surface-panel)] shadow-overlay overflow-hidden flex flex-col backdrop-blur-md',
        className
      )}
    >
      {/* Platform Header & Saved Views Tabs */}
      <div className="p-5 pb-3 border-b border-[var(--border-subtle)] space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-white tracking-tight">{title}</h3>
            {subtitle && <p className="text-2xs text-[var(--text-secondary)]">{subtitle}</p>}
          </div>

          <div className="flex items-center gap-2">
            {groupByKey && (
              <Button
                variant={isGrouped ? 'primary' : 'secondary'}
                size="sm"
                onClick={() => setIsGrouped(!isGrouped)}
                leftIcon={<Layers className="h-3.5 w-3.5" />}
                className="text-xs h-8"
              >
                Group
              </Button>
            )}

            <Button
              variant="secondary"
              size="sm"
              onClick={handleExportCsv}
              leftIcon={<Download className="h-3.5 w-3.5" />}
              className="text-xs h-8"
            >
              Export CSV
            </Button>
          </div>
        </div>

        {/* Saved Views Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          <span className="text-3xs font-semibold uppercase tracking-wider text-[var(--text-muted)] shrink-0 flex items-center gap-1">
            <Bookmark className="h-3 w-3 text-[#FF6B00]" /> Saved Views:
          </span>
          {savedViews.map((view) => (
            <button
              key={view.id}
              type="button"
              onClick={() => {
                setActiveViewId(view.id);
                setCurrentPage(1);
              }}
              className={cn(
                'px-3 py-1 rounded-full text-2xs font-medium border transition-all whitespace-nowrap cursor-pointer select-none',
                activeViewId === view.id
                  ? 'bg-[#FF6B00] text-white font-semibold border-[#FF6B00] shadow-sm'
                  : 'bg-[var(--surface-card)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:text-white hover:border-[var(--border-strong)]'
              )}
            >
              {view.name}
            </button>
          ))}
        </div>
      </div>

      {/* Omnibox Search Bar */}
      <div className="px-5 py-3 border-b border-[var(--border-subtle)] bg-[var(--surface-card)] flex items-center justify-between gap-3">
        <div className="relative flex-1 flex items-center max-w-md">
          <Search className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[var(--text-muted)]" />
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            placeholder={searchPlaceholder}
            className="h-8 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--surface-panel)] pl-8 pr-12 text-xs text-white placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[#FF6B00]"
          />
          <kbd className="absolute right-2.5 hidden sm:inline-flex text-3xs font-mono text-[var(--text-muted)] bg-[var(--surface-card)] px-1 rounded border border-[var(--border-subtle)]">
            ⌘F
          </kbd>
        </div>

        <div className="text-2xs font-mono text-[var(--text-muted)]">
          {sortedData.length} records indexed
        </div>
      </div>

      {/* Bulk Action Header when rows are selected */}
      {selectedIds.size > 0 && bulkActions && (
        <div className="bg-[var(--accent-surface)] border-b border-[#FF6B00]/40 px-5 py-2 flex items-center justify-between">
          <span className="text-xs font-semibold text-[#FF6B00]">
            {selectedIds.size} {selectedIds.size === 1 ? 'record' : 'records'} selected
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

      {/* Data Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse select-none">
          <thead>
            <tr className="border-b border-[var(--border-subtle)] bg-[var(--surface-panel)]/80">
              <th className="py-3 px-4 w-10">
                <input
                  type="checkbox"
                  checked={paginatedData.length > 0 && paginatedData.every((r) => selectedIds.has(keyExtractor(r)))}
                  onChange={handleSelectAll}
                  aria-label="Select all"
                  className="rounded border-[var(--border-strong)] bg-[var(--surface-card)] accent-[#FF6B00]"
                />
              </th>
              {columns.map((col) => (
                <th
                  key={col.key}
                  style={{ width: col.width }}
                  onClick={() => col.sortable !== false && handleSort(col.key)}
                  className={cn(
                    'py-3 px-4 text-2xs font-semibold uppercase tracking-wider text-[var(--text-muted)]',
                    col.sortable !== false && 'cursor-pointer hover:text-white',
                    col.pinned && 'sticky left-0 bg-[var(--surface-panel)] z-10'
                  )}
                >
                  <div className="flex items-center gap-1.5">
                    <span>{col.header}</span>
                    {col.sortable !== false && (
                      <span className="text-[var(--text-muted)]">
                        {sortColumn === col.key ? (
                          sortDirection === 'asc' ? (
                            <ArrowUp className="h-3 w-3 text-[#FF6B00]" />
                          ) : (
                            <ArrowDown className="h-3 w-3 text-[#FF6B00]" />
                          )
                        ) : (
                          <ArrowUpDown className="h-3 w-3 opacity-30 hover:opacity-100" />
                        )}
                      </span>
                    )}
                  </div>
                </th>
              ))}
              {rowActions && <th className="py-3 px-4 w-20 text-right">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)]">
            {paginatedData.length === 0 ? (
              <tr>
                <td colSpan={columns.length + (rowActions ? 2 : 1)} className="py-12">
                  <EmptyState title="No records found" message="Try selecting another saved view or search filter." />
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
                      isSelected && 'bg-[#FF6B00]/10'
                    )}
                  >
                    <td className="py-2.5 px-4">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => handleSelectRow(rowId)}
                        aria-label={`Select row ${rowId}`}
                        className="rounded border-[var(--border-strong)] bg-[var(--surface-card)] accent-[#FF6B00]"
                      />
                    </td>
                    {columns.map((col) => (
                      <td
                        key={col.key}
                        className={cn(
                          'py-3 px-4 text-xs text-[var(--text-primary)]',
                          col.pinned && 'sticky left-0 bg-[var(--surface-card)] font-semibold z-10'
                        )}
                      >
                        {col.render ? col.render(row) : (row[col.key] as React.ReactNode)}
                      </td>
                    ))}
                    {rowActions && (
                      <td className="py-2.5 px-4 text-right">
                        <div className="inline-flex items-center gap-1 justify-end">
                          {rowActions.map((ra, idx) => (
                            <Button
                              key={idx}
                              variant="ghost"
                              size="xs"
                              onClick={() => ra.onClick(row)}
                              className="text-2xs h-6 px-2 text-[#FFA64D] hover:text-white"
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
        <div className="p-4 border-t border-[var(--border-subtle)] bg-[var(--surface-panel)] flex items-center justify-between text-xs text-[var(--text-secondary)]">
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
            <span className="px-2 text-xs font-mono font-medium text-white">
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
