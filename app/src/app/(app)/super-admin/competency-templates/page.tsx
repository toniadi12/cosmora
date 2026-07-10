"use client";

import { useState } from "react";
import { Plus, Trash2, Globe } from "lucide-react";
import { SectionHeader, Button, Input, Table, type Column } from "@/components/ui";
import { competenciesApi, platformApi } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import type { ApiCompetency } from "@/types";

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
}

export default function CompetencyTemplates() {
  const [refresh, setRefresh] = useState(0);
  const { data, loading, error } = useApi(() => platformApi.competencyTemplates(), [refresh]);

  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [busy, setBusy] = useState(false);

  async function addTemplate() {
    if (!name.trim() || !category.trim()) return;
    setBusy(true);
    try {
      await competenciesApi.create({
        name: name.trim(),
        category: category.trim(),
        ...(description.trim() ? { description: description.trim() } : {}),
      });
      setName("");
      setCategory("");
      setDescription("");
      setRefresh((n) => n + 1);
    } finally {
      setBusy(false);
    }
  }

  async function removeTemplate(id: string) {
    await competenciesApi.remove(id);
    setRefresh((n) => n + 1);
  }

  const columns: Column<ApiCompetency>[] = [
    {
      key: "name",
      header: "Template",
      render: (c) => (
        <div className="flex items-center gap-2.5">
          <div className="grid h-8 w-8 place-items-center rounded-[8px] bg-surface-light">
            <Globe size={14} className="text-forest-mid" />
          </div>
          <div>
            <p className="font-semibold">{c.name}</p>
            {c.description && <p className="text-xs text-text-tertiary">{c.description}</p>}
          </div>
        </div>
      ),
    },
    { key: "category", header: "Kategori", render: (c) => c.category },
    { key: "created", header: "Dibuat", render: (c) => formatDate(c.createdAt) },
    {
      key: "action",
      header: "",
      align: "right",
      render: (c) => (
        <Button variant="ghost" size="sm" onClick={() => removeTemplate(c.id)}>
          <Trash2 size={14} />
        </Button>
      ),
    },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <SectionHeader
        title="Template Kompetensi"
        subtitle="Kompetensi global yang bisa diadopsi semua perusahaan untuk Training Need Analysis."
      />

      <div className="rounded-[14px] border border-border-mid bg-white-off p-6">
        <h2 className="mb-4 text-lg font-bold text-forest-dark">Template Baru</h2>
        <div className="flex flex-wrap items-end gap-3">
          <Input label="Nama" placeholder="mis. Communication" value={name} onChange={(e) => setName(e.target.value)} />
          <Input label="Kategori" placeholder="mis. Soft Skills" value={category} onChange={(e) => setCategory(e.target.value)} />
          <Input
            label="Deskripsi (opsional)"
            placeholder="Deskripsi singkat"
            className="min-w-64"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <Button variant="primary" onClick={addTemplate} disabled={busy}>
            <Plus size={16} /> Tambah Template
          </Button>
        </div>
      </div>

      {loading && <p className="text-sm text-text-secondary">Memuat template...</p>}
      {error && <p className="text-sm text-text-secondary">{error}</p>}
      {data && data.length === 0 && (
        <div className="grid place-items-center rounded-[14px] border border-border-mid bg-white-off py-16 text-sm text-text-secondary">
          Belum ada template global.
        </div>
      )}
      {data && data.length > 0 && <Table columns={columns} data={data} rowKey={(c) => c.id} />}
    </div>
  );
}
