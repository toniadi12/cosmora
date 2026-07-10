"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { cn } from "@/lib/cn";
import { SectionHeader, Badge, Toggle, Button, Input } from "@/components/ui";
import { coursesApi, quizzesApi } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import { useAppStore } from "@/store/useAppStore";

interface DraftQuestion {
  text: string;
  options: string[];
  correctIndex: number;
}

const selectClass =
  "h-10 rounded-[8px] border border-border-mid bg-white-off px-3 text-sm text-forest-dark focus:border-forest-mid focus:outline-none focus:ring-2 focus:ring-forest-mid/15";

export default function InstructorQuiz() {
  const currentUser = useAppStore((s) => s.currentUser);
  const { data: courses } = useApi(() => coursesApi.list());
  const myCourses = (courses ?? []).filter((c) => c.instructor?.id === currentUser?.id);

  const [courseId, setCourseId] = useState("");
  const [questions, setQuestions] = useState<DraftQuestion[]>([]);
  const [passingScore, setPassingScore] = useState(70);
  const [maxAttempts, setMaxAttempts] = useState(3);
  const [timeLimitMin, setTimeLimitMin] = useState(20);
  const [shuffle, setShuffle] = useState(true);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editIndex, setEditIndex] = useState<number | null>(null);

  // Form soal (tambah baru / edit existing)
  const [qText, setQText] = useState("");
  const [qOptions, setQOptions] = useState(["", "", "", ""]);
  const [qCorrect, setQCorrect] = useState(0);

  // Pilih kursus pertama otomatis
  useEffect(() => {
    if (!courseId && myCourses.length > 0) setCourseId(myCourses[0].id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [myCourses.length]);

  // Muat kuis saat kursus berganti
  useEffect(() => {
    if (!courseId) return;
    let active = true;
    setLoading(true);
    setSaved(false);
    quizzesApi
      .builder(courseId)
      .then((quiz) => {
        if (!active) return;
        if (quiz) {
          setQuestions(quiz.questions.map((q) => ({ text: q.text, options: q.options, correctIndex: q.correctIndex })));
          setPassingScore(quiz.passingScore);
          setMaxAttempts(quiz.maxAttempts);
          setTimeLimitMin(quiz.timeLimitMin);
          setShuffle(quiz.shuffle);
        } else {
          setQuestions([]);
        }
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [courseId]);

  function resetForm() {
    setQText("");
    setQOptions(["", "", "", ""]);
    setQCorrect(0);
    setShowForm(false);
    setEditIndex(null);
  }

  function startEdit(index: number) {
    const q = questions[index];
    setQText(q.text);
    setQOptions([...q.options, "", "", "", ""].slice(0, 4));
    setQCorrect(q.correctIndex);
    setEditIndex(index);
    setShowForm(true);
  }

  function submitQuestion() {
    const options = qOptions.map((o) => o.trim()).filter(Boolean);
    if (!qText.trim() || options.length < 2) return;
    const draft = { text: qText.trim(), options, correctIndex: Math.min(qCorrect, options.length - 1) };
    setQuestions((prev) =>
      editIndex === null ? [...prev, draft] : prev.map((q, i) => (i === editIndex ? draft : q)),
    );
    resetForm();
    setSaved(false);
  }

  function removeQuestion(index: number) {
    setQuestions((prev) => prev.filter((_, i) => i !== index));
    setSaved(false);
  }

  async function save() {
    if (!courseId || questions.length === 0) return;
    setBusy(true);
    try {
      await quizzesApi.upsert(courseId, {
        passingScore,
        maxAttempts,
        timeLimitMin,
        shuffle,
        questions: questions.map((q, order) => ({ ...q, order })),
      });
      setSaved(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <SectionHeader
        title="Kuis & Soal"
        subtitle="Kelola bank soal untuk kursus kamu."
        action={
          <Button
            variant="primary"
            onClick={() => (showForm ? resetForm() : setShowForm(true))}
            disabled={!courseId}
          >
            <Plus size={16} /> Tambah Soal
          </Button>
        }
      />

      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-semibold text-text-secondary">Kursus</label>
        <select className={cn(selectClass, "max-w-72")} value={courseId} onChange={(e) => setCourseId(e.target.value)}>
          {myCourses.length === 0 && <option value="">Belum ada kursus</option>}
          {myCourses.map((c) => (
            <option key={c.id} value={c.id}>{c.title}</option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_290px]">
        <div className="space-y-3">
          {showForm && (
            <div className="space-y-4 rounded-[12px] border-2 border-forest-dark bg-white-off p-5">
              <Input label="Pertanyaan" placeholder="Tulis pertanyaan..." value={qText} onChange={(e) => setQText(e.target.value)} />
              <div className="space-y-2">
                {qOptions.map((opt, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <button
                      onClick={() => setQCorrect(i)}
                      className={cn(
                        "grid h-6 w-6 shrink-0 place-items-center rounded-full border text-xs font-bold",
                        qCorrect === i
                          ? "border-forest-dark bg-forest-dark text-white-off"
                          : "border-border-mid text-text-tertiary",
                      )}
                      title="Tandai sebagai jawaban benar"
                    >
                      {String.fromCharCode(65 + i)}
                    </button>
                    <input
                      value={opt}
                      onChange={(e) =>
                        setQOptions((prev) => prev.map((o, oi) => (oi === i ? e.target.value : o)))
                      }
                      placeholder={`Opsi ${String.fromCharCode(65 + i)}${i < 2 ? "" : " (opsional)"}`}
                      className="h-9 flex-1 rounded-[8px] border border-border-mid bg-white-off px-3 text-sm text-forest-dark placeholder:text-text-tertiary focus:border-forest-mid focus:outline-none"
                    />
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <Button variant="primary" size="sm" onClick={submitQuestion}>
                  {editIndex === null ? "Tambahkan" : "Perbarui Soal"}
                </Button>
                <Button variant="ghost" size="sm" onClick={resetForm}>Batal</Button>
              </div>
            </div>
          )}

          {loading && <p className="text-sm text-text-secondary">Memuat kuis...</p>}
          {!loading && questions.length === 0 && (
            <div className="grid place-items-center rounded-[14px] border border-border-mid bg-white-off py-16 text-sm text-text-secondary">
              Belum ada soal — tambahkan soal pertama.
            </div>
          )}

          {questions.map((q, i) => (
            <div
              key={i}
              onClick={() => startEdit(i)}
              className={cn(
                "cursor-pointer rounded-[12px] bg-white-off p-5 transition-colors",
                editIndex === i ? "border-2 border-forest-dark" : "border border-border-mid hover:bg-surface-light",
              )}
            >
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold text-text-tertiary">
                  Soal {i + 1} · klik untuk edit
                </span>
                <div className="flex items-center gap-2">
                  <Badge variant="mono">Pilihan Ganda</Badge>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      removeQuestion(i);
                    }}
                    className="text-text-tertiary hover:text-forest-dark"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
              <p className="text-sm font-semibold text-forest-dark">{q.text}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {q.options.map((opt, oi) => (
                  <span
                    key={oi}
                    className={cn(
                      "rounded-[6px] px-2.5 py-1 text-xs",
                      oi === q.correctIndex
                        ? "bg-forest-dark font-semibold text-white-off"
                        : "bg-surface-light text-text-secondary",
                    )}
                  >
                    {opt}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>

        <aside className="lg:sticky lg:top-[76px] lg:self-start">
          <div className="space-y-4 rounded-[14px] border border-border-mid bg-white-off p-5">
            <h2 className="text-sm font-bold text-forest-dark">Pengaturan Kuis</h2>
            <Input
              id="passing"
              label="Nilai lulus (%)"
              type="number"
              value={passingScore}
              onChange={(e) => setPassingScore(Number(e.target.value))}
            />
            <Input
              id="attempts"
              label="Maks percobaan"
              type="number"
              value={maxAttempts}
              onChange={(e) => setMaxAttempts(Number(e.target.value))}
            />
            <Input
              id="timelimit"
              label="Batas waktu (menit)"
              type="number"
              value={timeLimitMin}
              onChange={(e) => setTimeLimitMin(Number(e.target.value))}
            />
            <div className="flex items-center justify-between border-t border-border-light pt-4">
              <span className="text-sm text-forest-dark">Acak urutan soal</span>
              <Toggle checked={shuffle} onChange={setShuffle} />
            </div>
            <Button variant="primary" fullWidth onClick={save} disabled={busy || questions.length === 0}>
              {busy ? "Menyimpan..." : "Simpan"}
            </Button>
            {saved && <p className="text-center text-xs font-medium text-forest-mid">Kuis tersimpan.</p>}
          </div>
        </aside>
      </div>
    </div>
  );
}
