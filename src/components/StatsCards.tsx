import { CheckCircle2, Stethoscope, UserX } from "lucide-react";
import type { DashboardStats } from "../types/doctor";

interface StatsCardsProps {
  stats: DashboardStats;
  loading: boolean;
}

export function StatsCards({ stats, loading }: StatsCardsProps) {
  const total = stats.total_doctors;
  const available = stats.available_doctors;
  const unavailable = stats.unavailable_doctors;

  const availablePercent =
    total > 0 ? Math.round((available / total) * 100) : 0;
  const unavailablePercent =
    total > 0 ? Math.round((unavailable / total) * 100) : 0;

  const specializationsCount = stats.specializations_count ?? 0;

  const cards = [
    {
      label: "Total Doctors",
      value: total,
      subtext:
        specializationsCount > 0
          ? `${specializationsCount} active specializations`
          : "Registered medical staff",
      icon: Stethoscope,
      iconClass: "text-[#1D63B8] bg-[#EFF6FF] border-[#BFDBFE]",
      valueClass: "text-[#0F2942]",
    },
    {
      label: "Available Doctors",
      value: available,
      subtext: `${availablePercent}% currently available`,
      icon: CheckCircle2,
      iconClass: "text-emerald-700 bg-emerald-50 border-emerald-200",
      valueClass: "text-[#0F2942]",
    },
    {
      label: "Unavailable Doctors",
      value: unavailable,
      subtext: `${unavailablePercent}% currently unavailable`,
      icon: UserX,
      iconClass: "text-rose-700 bg-rose-50 border-rose-200",
      valueClass: "text-[#0F2942]",
    },
  ];

  return (
    <section aria-label="Doctor availability summary" className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:gap-5">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="flex flex-col justify-between rounded-xl border border-[#DCE6F2] bg-white p-5 transition-colors duration-150 hover:border-[#BFD3EA]"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-slate-600">
                  {card.label}
                </p>
                {loading ? (
                  <div
                    className="mt-2.5 h-9 w-16 animate-pulse rounded bg-slate-200"
                    aria-hidden="true"
                  />
                ) : (
                  <p
                    className={`mt-2 text-3xl font-bold tracking-tight tabular-nums ${card.valueClass}`}
                  >
                    {card.value}
                  </p>
                )}
              </div>
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border ${card.iconClass}`}
                aria-hidden="true"
              >
                <Icon className="h-5 w-5" />
              </div>
            </div>

            <div className="mt-4 border-t border-slate-100 pt-3">
              {loading ? (
                <div
                  className="h-4 w-32 animate-pulse rounded bg-slate-100"
                  aria-hidden="true"
                />
              ) : (
                <p className="text-xs font-medium text-slate-500 tabular-nums">
                  {card.subtext}
                </p>
              )}
            </div>
          </div>
        );
      })}
    </section>
  );
}
