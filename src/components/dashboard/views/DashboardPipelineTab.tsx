import { PipelineView } from './PipelineView';
import { DashboardCreditCard } from '../billing/DashboardCreditCard';
import type { DashboardTabContentProps } from './DashboardTabContent';

export function DashboardPipelineTab({ props }: { props: DashboardTabContentProps }) {
  return (
    <>
      <DashboardCreditCard />
      <div className="h-5" />
      <PipelineView
        timelineFilter={props.timelineFilter}
        onSelectTimeline={props.setTimelineFilter}
        customRange={props.customRange}
        onCustomRangeChange={props.setCustomRange}
        timelineScopedJobs={props.timelineScopedJobs}
        totalJobsCount={props.jobs.length}
        isLoading={props.isLoading}
        metrics={props.metrics}
        searchQuery={props.searchQuery}
        onSearchChange={props.setSearchQuery}
        staleCount={props.staleCount}
        staleOnlyFilter={props.staleOnlyFilter}
        onToggleStaleFilter={() => props.setStaleOnlyFilter(!props.staleOnlyFilter)}
        viewMode={props.viewMode}
        onSelectViewMode={props.setViewMode}
        filteredJobs={props.filteredJobs}
        statusFilter={props.statusFilter}
        onSelectStatus={props.setStatusFilter}
        nowTime={props.nowTime}
        onSelectJob={props.setDrawerJob}
        onStatusChange={props.onJobStatusChange}
        onToggleImportant={props.handleToggleImportant}
        onApplyAndAdvance={props.handleApplyAndAdvance}
        onDeleteJob={props.onJobDelete}
        onSync={props.onSync}
        isSyncing={props.isSyncing}
      />
    </>
  );
}
