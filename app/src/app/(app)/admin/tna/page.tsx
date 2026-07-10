"use client";

import { useState } from "react";
import { Plus, Trash2, Globe, ClipboardList } from "lucide-react";
import { SectionHeader, FilterTabs, Button, Input, Badge, Table, type Column } from "@/components/ui";
import { cn } from "@/lib/cn";
import { competenciesApi, tnaApi, usersApi, enrollmentsApi } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import type {
  ApiCompetency,
  ApiRequirement,
  ApiDeptGapRow,
  ApiMemberGapRow,
  ApiRecommendation,
} from "@/types";

const tabs = ["Kompetensi", "Gap Analysis", "Rekomendasi"];
const levels = [1, 2, 3, 4, 5];

const selectClass =
  "h-10 rounded-[8px] border border-border-mid bg-white-off px-3 text-sm text-forest-dark focus:border-forest-mid focus:outline-none focus:ring-2 focus:ring-forest-mid/15";

/* ── Tab 1: kelola kompetensi + kebutuhan per departemen ── */
function TabKompetensi() {
  const [refresh, setRefresh] = useState(0);
  const { data: competencies } = useApi(() => competenciesApi.list(), [refresh]);
  const { data: requirements } = useApi(() => competenciesApi.requirements(), [refresh]);

  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [reqCompetencyId, setReqCompetencyId] = useState("");
  const [reqDepartment, setReqDepartment] = useState("");
  const [reqLevel, setReqLevel] = useState(3);
  const [busy, setBusy] = useState(false);

  async function addCompetency() {
    if (!name.trim() || !category.trim()) return;
    setBusy(true);
    try {
      await competenciesApi.create({ name: name.trim(), category: category.trim() });
      setName("");
      setCategory("");
      setRefresh((n) => n + 1);
    } finally {
      setBusy(false);
    }
  }

  async function removeCompetency(id: string) {
    await competenciesApi.remove(id);
    setRefresh((n) => n + 1);
  }

  async function addRequirement() {
    if (!reqCompetencyId || !reqDepartment.trim()) return;
    setBusy(true);
    try {
      await competenciesApi.upsertRequirement({
        competencyId: reqCompetencyId,
        department: reqDepartment.trim(),
        requiredLevel: reqLevel,
      });
      setReqDepartment("");
      setRefresh((n) => n + 1);
    } finally {
      setBusy(false);
    }
  }

  async function removeRequirement(id: string) {
    await competenciesApi.removeRequirement(id);
    setRefresh((n) => n + 1);
  }

  const reqColumns: Column<ApiRequirement>[] = [
    { key: "competency", header: "Kompetensi", render: (r) => r.competency.name },
    { key: "department", header: "Departemen", render: (r) => r.department },
    { key: "level", header: "Level Dibutuhkan", render: (r) => `${r.requiredLevel} / 5` },
    {
      key: "action",
      header: "",
      align: "right",
      render: (r) => (
        <Button variant="ghost" size="sm" onClick={() => removeRequirement(r.id)}>
          <Trash2 size={14} />
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-[14px] border border-border-mid bg-white-off p-6">
        <h2 className="mb-4 text-lg font-bold text-forest-dark">Daftar Kompetensi</h2>
        <div className="mb-5 flex flex-wrap items-end gap-3">
          <Input label="Nama" placeholder="mis. Public Speaking" value={name} onChange={(e) => setName(e.target.value)} />
          <Input label="Kategori" placeholder="mis. Soft Skills" value={category} onChange={(e) => setCategory(e.target.value)} />
          <Button variant="primary" onClick={addCompetency} disabled={busy}>
            <Plus size={16} /> Tambah
          </Button>
        </div>
        <div className="flex flex-wrap gap-2">
          {(competencies ?? []).map((c: ApiCompetency) => (
            <span
              key={c.id}
              className="inline-flex items-center gap-2 rounded-[8px] border border-border-mid bg-surface-light px-3 py-1.5 text-sm text-forest-dark"
            >
              {c.companyId === null && <Globe size={13} className="text-text-tertiary" />}
              <span className="font-semibold">{c.name}</span>
              <span className="text-xs text-text-tertiary">{c.category}</span>
              {c.companyId !== null && (
                <button onClick={() => removeCompetency(c.id)} className="text-text-tertiary hover:text-forest-dark">
                  <Trash2 size={13} />
                </button>
              )}
            </span>
          ))}
        </div>
        <p className="mt-3 text-xs text-text-tertiary">
          <Globe size={11} className="mr-1 inline" />
          = template global dari platform (tidak bisa dihapus admin).
        </p>
      </div>

      <div className="rounded-[14px] border border-border-mid bg-white-off p-6">
        <h2 className="mb-4 text-lg font-bold text-forest-dark">Kebutuhan per Departemen</h2>
        <div className="mb-5 flex flex-wrap items-end gap-3">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-text-secondary">Kompetensi</label>
            <select className={selectClass} value={reqCompetencyId} onChange={(e) => setReqCompetencyId(e.target.value)}>
              <option value="">Pilih kompetensi</option>
              {(competencies ?? []).map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <Input label="Departemen" placeholder="mis. Engineering" value={reqDepartment} onChange={(e) => setReqDepartment(e.target.value)} />
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-text-secondary">Level</label>
            <select className={selectClass} value={reqLevel} onChange={(e) => setReqLevel(Number(e.target.value))}>
              {levels.map((l) => (
                <option key={l} value={l}>{l}</option>
              ))}
            </select>
          </div>
          <Button variant="primary" onClick={addRequirement} disabled={busy}>
            <Plus size={16} /> Set Kebutuhan
          </Button>
        </div>
        {requirements && requirements.length > 0 ? (
          <Table columns={reqColumns} data={requirements} rowKey={(r) => r.id} />
        ) : (
          <p className="text-sm text-text-tertiary">Belum ada kebutuhan departemen.</p>
        )}
      </div>
    </div>
  );
}

/* ── Drill-down: gap per user dalam satu departemen ── */
function DepartmentDrilldown({ department }: { department: string }) {
  const { data, loading } = useApi(() => tnaApi.gapsDrilldown(department), [department]);

  const columns: Column<ApiMemberGapRow>[] = [
    { key: "competency", header: "Kompetensi", render: (r) => r.competency.name },
    { key: "required", header: "Dibutuhkan", render: (r) => `${r.requiredLevel}` },
    { key: "actual", header: "Aktual", render: (r) => (r.actualLevel === null ? "Belum dinilai" : `${r.actualLevel}`) },
    {
      key: "gap",
      header: "Gap",
      render: (r) => (
        <span className={cn("font-bold", r.gap > 0 ? "text-forest-dark" : "text-text-tertiary")}>
          {r.gap > 0 ? `−${r.gap}` : "0"}
        </span>
      ),
    },
  ];

  if (loading) return <p className="mt-4 text-sm text-text-tertiary">Memuat rincian per user...</p>;

  return (
    <div className="mt-4 space-y-4 border-t border-border-light pt-4">
      {(data ?? []).map((member) => (
        <div key={member.user.id}>
          <p className="mb-2 text-sm font-semibold text-forest-dark">{member.user.name}</p>
          {member.gaps.length > 0 ? (
            <Table columns={columns} data={member.gaps} rowKey={(r) => r.competency.id} />
          ) : (
            <p className="text-sm text-text-tertiary">Tidak ada kebutuhan kompetensi.</p>
          )}
        </div>
      ))}
    </div>
  );
}

/* ── Tab 2: matriks gap per departemen ── */
function TabGap() {
  const { data, loading } = useApi(() => tnaApi.gapsByDepartment());
  const [openDept, setOpenDept] = useState<string | null>(null);

  const columns: Column<ApiDeptGapRow>[] = [
    { key: "competency", header: "Kompetensi", render: (r) => r.competency.name },
    { key: "required", header: "Dibutuhkan", render: (r) => `${r.requiredLevel}` },
    { key: "actual", header: "Rata-rata Aktual", render: (r) => `${r.avgActual}` },
    {
      key: "gap",
      header: "Gap",
      render: (r) => (
        <span className={cn("font-bold", r.avgGap > 0 ? "text-forest-dark" : "text-text-tertiary")}>
          {r.avgGap > 0 ? `−${r.avgGap}` : "0"}
        </span>
      ),
    },
    { key: "assessed", header: "Dinilai", render: (r) => `${r.usersAssessed}/${r.usersTotal} orang` },
  ];

  return (
    <div className="space-y-6">
      {loading && <p className="text-sm text-text-secondary">Memuat gap analysis...</p>}
      {data && data.length === 0 && (
        <div className="grid place-items-center rounded-[14px] border border-border-mid bg-white-off py-16 text-sm text-text-secondary">
          Belum ada kebutuhan departemen untuk dianalisis.
        </div>
      )}
      {(data ?? []).map((dept) => (
        <div key={dept.department} className="rounded-[14px] border border-border-mid bg-white-off p-6">
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <h2 className="text-lg font-bold text-forest-dark">{dept.department}</h2>
            <Badge variant="draft">{dept.competencies.length} kompetensi</Badge>
            <Button
              variant="secondary"
              size="sm"
              className="ml-auto"
              onClick={() => setOpenDept(openDept === dept.department ? null : dept.department)}
            >
              {openDept === dept.department ? "Tutup rincian" : "Lihat per user"}
            </Button>
          </div>
          <Table columns={columns} data={dept.competencies} rowKey={(r) => r.competency.id} />
          {openDept === dept.department && <DepartmentDrilldown department={dept.department} />}
        </div>
      ))}
    </div>
  );
}

/* ── Tab 3: rekomendasi kursus penutup gap per karyawan ── */
function TabRekomendasi() {
  const { data: users } = useApi(() => usersApi.list());
  const [userId, setUserId] = useState("");
  const [refresh, setRefresh] = useState(0);
  const [assigned, setAssigned] = useState<string | null>(null);
  const { data: recs, loading } = useApi<ApiRecommendation[] | null>(
    () => (userId ? tnaApi.recommendations(userId) : Promise.resolve(null)),
    [userId, refresh],
  );

  const learners = (users ?? []).filter((u) => u.role === "employee" || u.role === "manager");

  async function assign(courseId: string, title: string) {
    await enrollmentsApi.assign(courseId, [userId]);
    setAssigned(title);
    setRefresh((n) => n + 1);
  }

  return (
    <div className="space-y-6">
      <div className="rounded-[14px] border border-border-mid bg-white-off p-6">
        <div className="flex flex-wrap items-end gap-3">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-text-secondary">Karyawan</label>
            <select
              className={cn(selectClass, "min-w-56")}
              value={userId}
              onChange={(e) => {
                setUserId(e.target.value);
                setAssigned(null);
              }}
            >
              <option value="">Pilih karyawan</option>
              {learners.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} {u.department ? `— ${u.department}` : ""}
                </option>
              ))}
            </select>
          </div>
          {assigned && <p className="pb-2.5 text-sm font-medium text-forest-mid">"{assigned}" berhasil di-assign.</p>}
        </div>
      </div>

      {userId && loading && <p className="text-sm text-text-secondary">Mencari kursus penutup gap...</p>}
      {userId && recs && recs.length === 0 && (
        <div className="grid place-items-center rounded-[14px] border border-border-mid bg-white-off py-16 text-sm text-text-secondary">
          Tidak ada gap yang bisa ditutup kursus — atau semua kursus relevan sudah di-assign.
        </div>
      )}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {(recs ?? []).map((r) => (
          <div key={r.id} className="flex items-center gap-4 rounded-[14px] border border-border-mid bg-white-off p-5">
            <div className="h-12 w-12 shrink-0 rounded-[10px]" style={{ backgroundColor: r.thumbnail }} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-forest-dark">{r.title}</p>
              <p className="text-xs text-text-tertiary">
                {r.category} · menutup {r.coversCompetencyIds.length} gap kompetensi
              </p>
            </div>
            <Button variant="primary" size="sm" onClick={() => assign(r.id, r.title)}>
              <ClipboardList size={14} /> Assign
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AdminTna() {
  const [tab, setTab] = useState(tabs[0]);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <SectionHeader
        title="Analisis Kebutuhan"
        subtitle="Training Need Analysis — kelola kompetensi, lihat gap, dan tutup dengan kursus."
      />
      <FilterTabs options={tabs} active={tab} onChange={setTab} />
      {tab === "Kompetensi" && <TabKompetensi />}
      {tab === "Gap Analysis" && <TabGap />}
      {tab === "Rekomendasi" && <TabRekomendasi />}
    </div>
  );
}
