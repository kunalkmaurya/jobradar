'use client';

import { CompanyRow } from './CompanyRow';
import type { CompanyEntry } from './companyDirectory';
import { useFeedPagination } from '../feed/useFeedPagination';
import { PaginationBar } from '../pagination/PaginationBar';

export function CompanyDirectoryList({
  companies,
  hasListings,
}: {
  companies: CompanyEntry[];
  hasListings: boolean;
}) {
  const pagination = useFeedPagination(companies.length);
  const visible = pagination.paginateItems(companies);

  return (
    <div className="flex min-h-full flex-col overflow-hidden rounded-lg border border-(--border-subtle) bg-(--bg-surface)">
      <div className="flex items-center justify-between border-b border-(--border-subtle) px-5 py-3 text-xs font-medium text-(--text-secondary)">
        <span>Company directory</span>
        <span>
          {companies.length} {companies.length === 1 ? 'company' : 'companies'}
        </span>
      </div>
      <div className="flex-1">
        {visible.length ? (
          visible.map((company) => (
            <CompanyRow key={company.name.toLowerCase()} company={company} />
          ))
        ) : (
          <p className="px-5 py-12 text-center text-sm text-(--text-secondary)">
            {hasListings ? 'No companies match these filters.' : 'No public company listings yet.'}
          </p>
        )}
      </div>
      <PaginationBar
        currentPage={pagination.currentPage}
        totalPages={pagination.totalPages}
        totalItems={pagination.totalItems}
        fromItem={pagination.fromItem}
        toItem={pagination.toItem}
        pageSize={pagination.pageSize}
        pageSizeOptions={pagination.pageSizeOptions}
        canPrevPage={pagination.canPrevPage}
        canNextPage={pagination.canNextPage}
        pageNumbers={pagination.pageNumbers}
        onPageChange={pagination.setPage}
        onPageSizeChange={pagination.setPageSize}
        onFirstPage={pagination.firstPage}
        onLastPage={pagination.lastPage}
        onPrevPage={pagination.prevPage}
        onNextPage={pagination.nextPage}
        itemLabel="companies"
      />
    </div>
  );
}
