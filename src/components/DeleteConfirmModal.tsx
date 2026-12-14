import { AlertTriangle, X } from "lucide-react";
import type { Doctor } from "../types/doctor";

interface DeleteConfirmModalProps {
  doctor: Doctor | null;
  deleting: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function DeleteConfirmModal({
  doctor,
  deleting,
  onConfirm,
  onCancel,
}: DeleteConfirmModalProps) {
  if (!doctor) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F2942]/40 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
    >
      <div className="w-full max-w-md rounded-xl border border-[#DCE6F2] bg-white p-6 shadow-lg">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-rose-200 bg-rose-50 text-rose-700">
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="delete-modal-title"
                className="text-base font-semibold text-[#0F2942]"
              >
                Delete Doctor Record
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Are you sure you want to remove{" "}
                <span className="font-semibold text-[#0F2942]">
                  {doctor.name}
                </span>{" "}
                ({doctor.specialization})? This action cannot be undone.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCancel}
            aria-label="Close confirmation"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            disabled={deleting}
            className="inline-flex min-h-[40px] items-center justify-center whitespace-nowrap rounded-lg border border-[#CBD9EA] bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-[#F4F8FC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D63B8]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={deleting}
            className="inline-flex min-h-[40px] items-center justify-center whitespace-nowrap rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-rose-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600 focus-visible:ring-offset-2 disabled:opacity-60"
          >
            {deleting ? "Deleting..." : "Delete Doctor"}
          </button>
        </div>
      </div>
    </div>
  );
}
