import {
  AlertCircle,
  CheckCircle2,
  LayoutDashboard,
  Menu,
  Plus,
  Stethoscope,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { DeleteConfirmModal } from "./components/DeleteConfirmModal";
import { DoctorFormModal } from "./components/DoctorFormModal";
import {
  DoctorTable,
  isDoctorRecordAvailable,
} from "./components/DoctorTable";
import { StatsCards } from "./components/StatsCards";
import {
  API_BASE_URL,
  createDoctor,
  deleteDoctorById,
  fetchDashboardStats,
  fetchDoctors,
  updateDoctor,
} from "./services/doctorApi";
import type {
  AvailabilityFilter,
  DashboardStats,
  Doctor,
  DoctorFormData,
} from "./types/doctor";

const INITIAL_FORM: DoctorFormData = {
  name: "",
  specialization: "",
  available_days: "",
  available_time: "",
  is_available: true,
};

const INITIAL_STATS: DashboardStats = {
  total_doctors: 0,
  available_doctors: 0,
  unavailable_doctors: 0,
  specializations_count: 0,
};

type ActiveSection = "overview" | "directory";

interface ToastMessage {
  type: "success" | "error";
  text: string;
}

export default function App() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [stats, setStats] = useState<DashboardStats>(INITIAL_STATS);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [backendError, setBackendError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState<string>("");
  const [availabilityFilter, setAvailabilityFilter] =
    useState<AvailabilityFilter>("all");
  const [activeSection, setActiveSection] = useState<ActiveSection>("overview");
  const [mobileNavOpen, setMobileNavOpen] = useState<boolean>(false);

  const [isFormOpen, setIsFormOpen] = useState<boolean>(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<DoctorFormData>(INITIAL_FORM);
  const [submitting, setSubmitting] = useState<boolean>(false);

  const [doctorToDelete, setDoctorToDelete] = useState<Doctor | null>(null);
  const [deleting, setDeleting] = useState<boolean>(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const directoryRef = useRef<HTMLDivElement | null>(null);

  const showToast = useCallback((type: "success" | "error", text: string) => {
    setToast({ type, text });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const loadDashboardData = useCallback(async (isManualRefresh = false) => {
    if (isManualRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      const [doctorsData, statsData] = await Promise.all([
        fetchDoctors(),
        fetchDashboardStats(),
      ]);
      setDoctors(doctorsData);
      setStats(statsData);
      setBackendError(null);
    } catch {
      setBackendError(
        `Unable to connect to the FastAPI backend at ${API_BASE_URL}. Ensure FastAPI and MongoDB Atlas are running.`
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadDashboardData(false);
  }, [loadDashboardData]);

  const filteredDoctors = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return doctors.filter((doctor) => {
      const matchesQuery =
        !query ||
        doctor.name?.toLowerCase().includes(query) ||
        doctor.specialization?.toLowerCase().includes(query) ||
        doctor.available_days?.toLowerCase().includes(query);

      if (!matchesQuery) return false;

      const available = isDoctorRecordAvailable(doctor);
      if (availabilityFilter === "available") return available;
      if (availabilityFilter === "unavailable") return !available;
      return true;
    });
  }, [doctors, searchQuery, availabilityFilter]);

  function openAddModal() {
    setEditingId(null);
    setForm(INITIAL_FORM);
    setIsFormOpen(true);
    setMobileNavOpen(false);
  }

  function openEditModal(doctor: Doctor) {
    setEditingId(doctor._id);
    setForm({
      name: doctor.name || "",
      specialization: doctor.specialization || "",
      available_days: doctor.available_days || "",
      available_time: doctor.available_time || "",
      is_available: isDoctorRecordAvailable(doctor),
    });
    setIsFormOpen(true);
  }

  function closeFormModal() {
    if (submitting) return;
    setIsFormOpen(false);
    setEditingId(null);
    setForm(INITIAL_FORM);
  }

  function handleFormChange(
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  }

  async function handleSaveDoctor(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);

    try {
      if (editingId) {
        await updateDoctor(editingId, form);
        showToast("success", "Doctor details updated.");
      } else {
        await createDoctor(form);
        showToast("success", "New doctor added to directory.");
      }
      setIsFormOpen(false);
      setEditingId(null);
      setForm(INITIAL_FORM);
      await loadDashboardData(true);
    } catch (error) {
      showToast(
        "error",
        error instanceof Error
          ? error.message
          : "Unable to save doctor. Check backend connection."
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleToggleAvailability(doctor: Doctor) {
    const nextAvailability = !isDoctorRecordAvailable(doctor);
    setTogglingId(doctor._id);

    try {
      await updateDoctor(doctor._id, {
        name: doctor.name,
        specialization: doctor.specialization,
        available_days: doctor.available_days,
        available_time: doctor.available_time,
        is_available: nextAvailability,
      });
      showToast(
        "success",
        `${doctor.name} marked as ${
          nextAvailability ? "Available" : "Unavailable"
        }.`
      );
      await loadDashboardData(true);
    } catch (error) {
      showToast(
        "error",
        error instanceof Error
          ? error.message
          : "Failed to update availability."
      );
    } finally {
      setTogglingId(null);
    }
  }

  async function handleConfirmDelete() {
    if (!doctorToDelete) return;
    setDeleting(true);

    try {
      await deleteDoctorById(doctorToDelete._id);
      showToast("success", `${doctorToDelete.name} removed from directory.`);
      setDoctorToDelete(null);
      await loadDashboardData(true);
    } catch (error) {
      showToast(
        "error",
        error instanceof Error ? error.message : "Delete failed."
      );
    } finally {
      setDeleting(false);
    }
  }

  function navigateToSection(section: ActiveSection) {
    setActiveSection(section);
    setMobileNavOpen(false);
    if (section === "directory") {
      directoryRef.current?.scrollIntoView({ behavior: "smooth" });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white">
      <div>
        <div className="flex h-16 items-center gap-2.5 border-b border-[#DCE6F2] px-5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#1D63B8] text-white">
            <Stethoscope className="h-4 w-4" aria-hidden="true" />
          </div>
          <span className="whitespace-nowrap text-base font-bold tracking-tight text-[#0F2942]">
            MedSchedule
          </span>
        </div>

        <nav className="space-y-1 p-3" aria-label="Admin navigation">
          <button
            type="button"
            onClick={() => navigateToSection("overview")}
            className={`flex min-h-[42px] w-full items-center gap-3 whitespace-nowrap rounded-lg px-3.5 py-2.5 text-left text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D63B8] ${
              activeSection === "overview"
                ? "bg-[#EFF6FF] text-[#1D63B8] font-semibold"
                : "text-slate-600 hover:bg-[#F4F8FC] hover:text-[#0F2942]"
            }`}
          >
            <LayoutDashboard className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Dashboard</span>
          </button>

          <button
            type="button"
            onClick={() => navigateToSection("directory")}
            className={`flex min-h-[42px] w-full items-center gap-3 whitespace-nowrap rounded-lg px-3.5 py-2.5 text-left text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D63B8] ${
              activeSection === "directory"
                ? "bg-[#EFF6FF] text-[#1D63B8] font-semibold"
                : "text-slate-600 hover:bg-[#F4F8FC] hover:text-[#0F2942]"
            }`}
          >
            <Users className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Doctor Directory</span>
          </button>

          <button
            type="button"
            onClick={openAddModal}
            className="flex min-h-[42px] w-full items-center gap-3 whitespace-nowrap rounded-lg px-3.5 py-2.5 text-left text-sm font-medium text-slate-600 transition-colors duration-150 hover:bg-[#F4F8FC] hover:text-[#0F2942] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D63B8]"
          >
            <UserPlus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Add Doctor</span>
          </button>
        </nav>
      </div>

      <div className="border-t border-[#DCE6F2] p-4">
        <p className="text-xs font-medium text-slate-500">
          Doctor Availability Management
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F4F8FC] text-[#0F2942] lg:flex">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-[#DCE6F2] bg-white lg:block">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile Navigation Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#0F2942]/40"
            onClick={() => setMobileNavOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-64 max-w-[80vw] border-r border-[#DCE6F2] bg-white shadow-xl">
            <button
              type="button"
              onClick={() => setMobileNavOpen(false)}
              aria-label="Close navigation menu"
              className="absolute right-3 top-3.5 flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
            >
              <X className="h-5 w-5" />
            </button>
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[#DCE6F2] bg-white px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation menu"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#DCE6F2] text-slate-700 hover:bg-[#F4F8FC] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex min-w-0 items-center gap-2 text-sm">
              <span className="hidden text-slate-400 sm:inline">Admin</span>
              <span className="hidden text-slate-300 sm:inline" aria-hidden="true">
                /
              </span>
              <h1 className="truncate text-base font-bold text-[#0F2942] sm:text-lg">
                Doctor Availability Dashboard
              </h1>
            </div>
          </div>

          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex min-h-[40px] items-center justify-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-[#1D63B8] px-4 py-2 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#174F96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D63B8] focus-visible:ring-offset-2"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add Doctor</span>
          </button>
        </header>

        <main className="mx-auto w-full max-w-[1280px] flex-1 space-y-6 p-4 sm:p-6 lg:p-8">
          {/* Inline Toast Feedback */}
          {toast && (
            <div
              role="status"
              className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm font-medium ${
                toast.type === "success"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                  : "border-rose-200 bg-rose-50 text-rose-800"
              }`}
            >
              <div className="flex items-center gap-2.5">
                {toast.type === "success" ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                ) : (
                  <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                )}
                <span>{toast.text}</span>
              </div>
              <button
                type="button"
                onClick={() => setToast(null)}
                aria-label="Dismiss message"
                className="rounded p-1 opacity-70 hover:opacity-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* Backend Connection Error Banner */}
          {backendError && (
            <div
              role="alert"
              className="flex flex-col gap-3 rounded-xl border border-rose-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-start gap-3">
                <AlertCircle
                  className="mt-0.5 h-5 w-5 shrink-0 text-rose-600"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-sm font-semibold text-[#0F2942]">
                    FastAPI Backend Unreachable
                  </p>
                  <p className="mt-0.5 text-sm text-slate-600">
                    {backendError}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => loadDashboardData(true)}
                className="inline-flex min-h-[40px] items-center justify-center whitespace-nowrap shrink-0 rounded-lg border border-[#CBD9EA] bg-white px-4 py-2 text-sm font-semibold text-[#1D63B8] transition-colors hover:bg-[#EFF6FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D63B8]"
              >
                Retry Connection
              </button>
            </div>
          )}

          {/* KPI Summary Strip */}
          <StatsCards stats={stats} loading={loading} />

          {/* Doctor Directory Table */}
          <div ref={directoryRef}>
            <DoctorTable
              doctors={doctors}
              filteredDoctors={filteredDoctors}
              loading={loading}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              availabilityFilter={availabilityFilter}
              onFilterChange={setAvailabilityFilter}
              onAddClick={openAddModal}
              onEditClick={openEditModal}
              onDeleteClick={(doctor) => setDoctorToDelete(doctor)}
              onToggleAvailability={handleToggleAvailability}
              togglingId={togglingId}
              onRefresh={() => loadDashboardData(true)}
              refreshing={refreshing}
            />
          </div>
        </main>
      </div>

      {/* Add / Edit Doctor Modal */}
      <DoctorFormModal
        isOpen={isFormOpen}
        editingId={editingId}
        form={form}
        submitting={submitting}
        onChange={handleFormChange}
        onAvailabilityChange={(isAvailable) =>
          setForm((prev) => ({ ...prev, is_available: isAvailable }))
        }
        onSubmit={handleSaveDoctor}
        onClose={closeFormModal}
      />

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        doctor={doctorToDelete}
        deleting={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          if (!deleting) setDoctorToDelete(null);
        }}
      />
    </div>
  );
}
