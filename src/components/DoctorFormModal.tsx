import { X } from "lucide-react";
import type { ChangeEvent, FormEvent } from "react";
import type { DoctorFormData } from "../types/doctor";

interface DoctorFormModalProps {
  isOpen: boolean;
  editingId: string | null;
  form: DoctorFormData;
  submitting: boolean;
  onChange: (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => void;
  onAvailabilityChange: (isAvailable: boolean) => void;
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
  onClose: () => void;
}

export function DoctorFormModal({
  isOpen,
  editingId,
  form,
  submitting,
  onChange,
  onAvailabilityChange,
  onSubmit,
  onClose,
}: DoctorFormModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F2942]/40 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="doctor-form-title"
    >
      <div className="w-full max-w-lg rounded-xl border border-[#DCE6F2] bg-white shadow-lg">
        <div className="flex items-center justify-between border-b border-[#DCE6F2] px-6 py-4">
          <div>
            <h2
              id="doctor-form-title"
              className="text-lg font-semibold text-[#0F2942]"
            >
              {editingId ? "Edit Doctor Details" : "Add New Doctor"}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              {editingId
                ? "Update doctor schedule and availability in MongoDB."
                : "Register a new doctor and assign availability schedule."}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-[#0F2942] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D63B8]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={onSubmit} className="space-y-4 p-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label
                htmlFor="doctor-name"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Doctor Name
              </label>
              <input
                id="doctor-name"
                type="text"
                name="name"
                placeholder="e.g. Dr. Priya Sharma"
                value={form.name}
                onChange={onChange}
                required
                className="min-h-[42px] w-full rounded-lg border border-[#CBD9EA] bg-white px-3.5 py-2 text-sm text-[#0F2942] placeholder:text-slate-400 focus:border-[#1D63B8] focus:outline-none focus:ring-2 focus:ring-[#1D63B8]/20"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="doctor-specialization"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Specialization
              </label>
              <input
                id="doctor-specialization"
                type="text"
                name="specialization"
                placeholder="e.g. Cardiology"
                value={form.specialization}
                onChange={onChange}
                required
                className="min-h-[42px] w-full rounded-lg border border-[#CBD9EA] bg-white px-3.5 py-2 text-sm text-[#0F2942] placeholder:text-slate-400 focus:border-[#1D63B8] focus:outline-none focus:ring-2 focus:ring-[#1D63B8]/20"
              />
            </div>

            <div>
              <label
                htmlFor="doctor-days"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Available Days
              </label>
              <input
                id="doctor-days"
                type="text"
                name="available_days"
                placeholder="e.g. Mon - Fri"
                value={form.available_days}
                onChange={onChange}
                required
                className="min-h-[42px] w-full rounded-lg border border-[#CBD9EA] bg-white px-3.5 py-2 text-sm text-[#0F2942] placeholder:text-slate-400 focus:border-[#1D63B8] focus:outline-none focus:ring-2 focus:ring-[#1D63B8]/20"
              />
            </div>

            <div>
              <label
                htmlFor="doctor-time"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Available Time
              </label>
              <input
                id="doctor-time"
                type="text"
                name="available_time"
                placeholder="e.g. 09:00 AM - 02:00 PM"
                value={form.available_time}
                onChange={onChange}
                required
                className="min-h-[42px] w-full rounded-lg border border-[#CBD9EA] bg-white px-3.5 py-2 text-sm text-[#0F2942] placeholder:text-slate-400 focus:border-[#1D63B8] focus:outline-none focus:ring-2 focus:ring-[#1D63B8]/20"
              />
            </div>
          </div>

          <div>
            <span className="mb-1.5 block text-xs font-semibold text-slate-700">
              Availability Status
            </span>
            <div
              role="group"
              aria-label="Availability status"
              className="grid grid-cols-2 gap-2 rounded-lg border border-[#DCE6F2] bg-[#F4F8FC] p-1"
            >
              <button
                type="button"
                onClick={() => onAvailabilityChange(true)}
                className={`min-h-[38px] rounded-md px-3 py-1.5 text-sm font-semibold transition-colors ${
                  form.is_available
                    ? "bg-white text-emerald-700 shadow-xs"
                    : "text-slate-600 hover:text-[#0F2942]"
                }`}
              >
                Available
              </button>
              <button
                type="button"
                onClick={() => onAvailabilityChange(false)}
                className={`min-h-[38px] rounded-md px-3 py-1.5 text-sm font-semibold transition-colors ${
                  !form.is_available
                    ? "bg-white text-rose-700 shadow-xs"
                    : "text-slate-600 hover:text-[#0F2942]"
                }`}
              >
                Unavailable
              </button>
            </div>
          </div>

          <div className="flex flex-col-reverse gap-2.5 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="inline-flex min-h-[40px] items-center justify-center whitespace-nowrap rounded-lg border border-[#CBD9EA] bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-[#F4F8FC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D63B8]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-[40px] items-center justify-center whitespace-nowrap rounded-lg bg-[#1D63B8] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#174F96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D63B8] focus-visible:ring-offset-2 disabled:opacity-60"
            >
              {submitting
                ? "Saving..."
                : editingId
                ? "Update Doctor"
                : "Add Doctor"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
