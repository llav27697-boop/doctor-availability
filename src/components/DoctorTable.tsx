import {
  CheckCircle2,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  XCircle,
} from "lucide-react";
import type { AvailabilityFilter, Doctor } from "../types/doctor";

interface DoctorTableProps {
  doctors: Doctor[];
  filteredDoctors: Doctor[];
  loading: boolean;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  availabilityFilter: AvailabilityFilter;
  onFilterChange: (filter: AvailabilityFilter) => void;
  onAddClick: () => void;
  onEditClick: (doctor: Doctor) => void;
  onDeleteClick: (doctor: Doctor) => void;
  onToggleAvailability: (doctor: Doctor) => void;
  togglingId: string | null;
  onRefresh: () => void;
  refreshing: boolean;
}

export function isDoctorRecordAvailable(doctor: Doctor): boolean {
  if (typeof doctor.is_available === "boolean") {
    return doctor.is_available;
  }
  const days = String(doctor.available_days || "").trim().toLowerCase();
  const time = String(doctor.available_time || "").trim().toLowerCase();
  if (
    !days ||
    !time ||
    days === "none" ||
    days === "unavailable" ||
    days === "off" ||
    time === "none" ||
    time === "unavailable" ||
    time === "off"
  ) {
    return false;
  }
  return true;
}

export function DoctorTable({
  doctors,
  filteredDoctors,
  loading,
  searchQuery,
  onSearchChange,
  availabilityFilter,
  onFilterChange,
  onAddClick,
  onEditClick,
  onDeleteClick,
  onToggleAvailability,
  togglingId,
  onRefresh,
  refreshing,
}: DoctorTableProps) {
  const hasFiltersApplied =
    searchQuery.trim().length > 0 || availabilityFilter !== "all";

  return (
    <section
      aria-label="Doctor directory"
      className="overflow-hidden rounded-xl border border-[#DCE6F2] bg-white"
    >
      {/* Directory Toolbar */}
      <div className="flex flex-col gap-4 border-b border-[#DCE6F2] p-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-[#0F2942]">
            Doctor Directory
          </h2>
          <p className="mt-0.5 text-sm text-slate-500 tabular-nums">
            Showing {filteredDoctors.length} of {doctors.length} doctors
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          {/* Search Input */}
          <div className="relative min-w-[220px] flex-1 sm:flex-initial">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search name or specialization..."
              aria-label="Search doctors by name or specialization"
              className="min-h-[40px] w-full rounded-lg border border-[#CBD9EA] bg-[#F8FBFF] py-2 pl-9 pr-3 text-sm text-[#0F2942] placeholder:text-slate-400 focus:border-[#1D63B8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D63B8]/20"
            />
          </div>

          {/* Segmented Availability Filter */}
          <div
            role="group"
            aria-label="Filter by availability status"
            className="inline-flex items-center rounded-lg border border-[#DCE6F2] bg-[#F4F8FC] p-1"
          >
            {(
              [
                { key: "all", label: "All" },
                { key: "available", label: "Available" },
                { key: "unavailable", label: "Unavailable" },
              ] as const
            ).map((tab) => {
              const active = availabilityFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => onFilterChange(tab.key)}
                  className={`min-h-[32px] whitespace-nowrap shrink-0 rounded-md px-3 py-1 text-xs font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D63B8] ${
                    active
                      ? "bg-white text-[#1D63B8] shadow-xs"
                      : "text-slate-600 hover:text-[#0F2942]"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Refresh Button */}
          <button
            type="button"
            onClick={onRefresh}
            disabled={refreshing || loading}
            aria-label="Refresh doctor list and statistics"
            className="inline-flex min-h-[40px] items-center justify-center gap-2 whitespace-nowrap shrink-0 rounded-lg border border-[#CBD9EA] bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors duration-150 hover:bg-[#F4F8FC] hover:text-[#0F2942] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D63B8] disabled:opacity-50"
          >
            <RefreshCw
              className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Loading Skeleton */}
      {loading && (
        <div className="divide-y divide-slate-100 p-5" aria-busy="true">
          {[0, 1, 2, 3].map((row) => (
            <div
              key={row}
              className="flex flex-col gap-3 py-3.5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-center gap-4">
                <div className="h-4 w-36 animate-pulse rounded bg-slate-200" />
                <div className="h-4 w-28 animate-pulse rounded bg-slate-100" />
              </div>
              <div className="flex items-center gap-3">
                <div className="h-4 w-24 animate-pulse rounded bg-slate-100" />
                <div className="h-8 w-20 animate-pulse rounded bg-slate-200" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!loading && filteredDoctors.length === 0 && (
        <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
          <p className="text-base font-semibold text-[#0F2942]">
            {hasFiltersApplied
              ? "No doctors match your current filter"
              : "No doctors registered yet"}
          </p>
          <p className="mt-1.5 max-w-md text-sm text-slate-500">
            {hasFiltersApplied
              ? "Try clearing your search query or switching the availability filter."
              : "Add your first doctor to populate the directory and availability metrics."}
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            {hasFiltersApplied ? (
              <button
                type="button"
                onClick={() => {
                  onSearchChange("");
                  onFilterChange("all");
                }}
                className="inline-flex min-h-[40px] items-center justify-center whitespace-nowrap shrink-0 rounded-lg border border-[#CBD9EA] bg-white px-4 py-2 text-sm font-medium text-[#0F2942] transition-colors hover:bg-[#F4F8FC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D63B8]"
              >
                Clear Filters
              </button>
            ) : (
              <button
                type="button"
                onClick={onAddClick}
                className="inline-flex min-h-[40px] items-center justify-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-[#1D63B8] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#174F96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D63B8] focus-visible:ring-offset-2"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Add First Doctor</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Desktop Data Table */}
      {!loading && filteredDoctors.length > 0 && (
        <>
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-[#DCE6F2] bg-[#F8FBFF] text-xs font-semibold tracking-wide text-slate-600">
                  <th scope="col" className="px-5 py-3.5">
                    Doctor Name
                  </th>
                  <th scope="col" className="px-5 py-3.5">
                    Specialization
                  </th>
                  <th scope="col" className="px-5 py-3.5">
                    Available Days
                  </th>
                  <th scope="col" className="px-5 py-3.5">
                    Available Time
                  </th>
                  <th scope="col" className="px-5 py-3.5">
                    Status
                  </th>
                  <th scope="col" className="px-5 py-3.5 text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredDoctors.map((doctor) => {
                  const available = isDoctorRecordAvailable(doctor);
                  const isToggling = togglingId === doctor._id;

                  return (
                    <tr
                      key={doctor._id}
                      className="transition-colors duration-150 hover:bg-[#F8FBFF]"
                    >
                      <td className="px-5 py-3.5 font-semibold text-[#0F2942]">
                        {doctor.name}
                      </td>
                      <td className="px-5 py-3.5 text-slate-600">
                        {doctor.specialization}
                      </td>
                      <td className="px-5 py-3.5 text-slate-600 tabular-nums">
                        {doctor.available_days}
                      </td>
                      <td className="px-5 py-3.5 font-mono-tabular text-xs text-slate-700">
                        {doctor.available_time}
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                            available ? "text-emerald-700" : "text-rose-700"
                          }`}
                        >
                          {available ? (
                            <CheckCircle2
                              className="h-4 w-4 shrink-0"
                              aria-hidden="true"
                            />
                          ) : (
                            <XCircle
                              className="h-4 w-4 shrink-0"
                              aria-hidden="true"
                            />
                          )}
                          <span>
                            {available ? "Available" : "Unavailable"}
                          </span>
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => onToggleAvailability(doctor)}
                            disabled={isToggling}
                            className="inline-flex min-h-[36px] items-center justify-center whitespace-nowrap shrink-0 rounded-md border border-[#CBD9EA] bg-white px-3 py-1.5 text-xs font-medium text-[#1D63B8] transition-colors duration-150 hover:border-[#1D63B8] hover:bg-[#EFF6FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D63B8] disabled:opacity-50"
                          >
                            {isToggling
                              ? "Saving..."
                              : available
                              ? "Set Unavailable"
                              : "Set Available"}
                          </button>

                          <button
                            type="button"
                            onClick={() => onEditClick(doctor)}
                            aria-label={`Edit ${doctor.name}`}
                            className="inline-flex min-h-[36px] items-center justify-center gap-1.5 whitespace-nowrap shrink-0 rounded-md border border-[#CBD9EA] bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors duration-150 hover:bg-[#F4F8FC] hover:text-[#0F2942] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D63B8]"
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Edit</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => onDeleteClick(doctor)}
                            aria-label={`Delete ${doctor.name}`}
                            className="inline-flex min-h-[36px] items-center justify-center gap-1.5 whitespace-nowrap shrink-0 rounded-md border border-rose-200 bg-white px-3 py-1.5 text-xs font-medium text-rose-700 transition-colors duration-150 hover:bg-rose-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Delete</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Responsive List (Clean Hairline Rows, No Nested Cards) */}
          <div className="divide-y divide-slate-100 md:hidden">
            {filteredDoctors.map((doctor) => {
              const available = isDoctorRecordAvailable(doctor);
              const isToggling = togglingId === doctor._id;

              return (
                <div key={doctor._id} className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-base font-semibold text-[#0F2942]">
                        {doctor.name}
                      </h3>
                      <p className="mt-0.5 text-sm text-slate-600">
                        {doctor.specialization}
                      </p>
                    </div>
                    <span
                      className={`inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold ${
                        available ? "text-emerald-700" : "text-rose-700"
                      }`}
                    >
                      {available ? (
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <XCircle className="h-4 w-4" aria-hidden="true" />
                      )}
                      <span>{available ? "Available" : "Unavailable"}</span>
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 tabular-nums">
                    <span>Days: {doctor.available_days}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular text-slate-700">
                      Time: {doctor.available_time}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => onToggleAvailability(doctor)}
                      disabled={isToggling}
                      className="inline-flex min-h-[44px] flex-1 items-center justify-center whitespace-nowrap rounded-lg border border-[#CBD9EA] bg-white px-3 py-2 text-xs font-semibold text-[#1D63B8] transition-colors hover:bg-[#EFF6FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D63B8] disabled:opacity-50"
                    >
                      {isToggling
                        ? "Saving..."
                        : available
                        ? "Set Unavailable"
                        : "Set Available"}
                    </button>

                    <button
                      type="button"
                      onClick={() => onEditClick(doctor)}
                      className="inline-flex min-h-[44px] items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-[#CBD9EA] bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-[#F4F8FC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D63B8]"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Edit</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onDeleteClick(doctor)}
                      className="inline-flex min-h-[44px] items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-rose-200 bg-white px-3.5 py-2 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
