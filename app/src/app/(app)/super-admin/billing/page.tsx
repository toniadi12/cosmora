"use client";

import { SectionHeader, KpiCard, ProgressBar } from "@/components/ui";
import { platformApi } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import { formatIdr } from "@/lib/format";

export default function BillingGlobal() {
  const { data, loading, error } = useApi(() => platformApi.billing());
  const totalCompanies = data ? data.planDistribution.reduce((s, p) => s + p.companies, 0) : 0;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <SectionHeader title="Billing Global" subtitle="Ringkasan pendapatan seluruh platform." />

      {loading && <p className="text-sm text-text-secondary">Memuat...</p>}
      {error && <p className="text-sm text-text-secondary">{error}</p>}

      {data && (
        <>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <KpiCard label="MRR" value={formatIdr(data.mrrIdr)} />
            <KpiCard label="ARR Proyeksi" value={formatIdr(data.arrIdr)} />
            <KpiCard label="Churn" value="1.2%" sub="-0.3% dari bulan lalu" />
          </div>

          <div className="rounded-[14px] border border-border-mid bg-white-off p-6">
            <h2 className="mb-5 text-lg font-bold text-forest-dark">Distribusi Paket</h2>
            <div className="space-y-4">
              {data.planDistribution.map((item) => (
                <div key={item.plan}>
                  <div className="mb-1.5 flex justify-between text-sm">
                    <span className="font-medium text-forest-dark">{item.plan}</span>
                    <span className="text-text-secondary tabular-nums">{item.companies} perusahaan</span>
                  </div>
                  <ProgressBar value={totalCompanies ? (item.companies / totalCompanies) * 100 : 0} />
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
