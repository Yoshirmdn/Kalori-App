"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Check,
  CircleAlert,
  Scale,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import BentoTile from "@/components/elements/BentoTile";
import Button from "@/components/elements/Button";
import IconButton from "@/components/elements/IconButton";
import NumberInput from "@/components/elements/NumberInput";
import Spinner from "@/components/elements/Spinner";
import ChoiceTile from "@/components/fragments/ChoiceTile";
import MacroSummary from "@/components/fragments/MacroSummary";
import { apiFetch } from "@/utils/api";
import { calculateTargets, validateProfile } from "@/utils/targets";
import type { Activity, Goal, ProfileInput, Sex } from "@/types/profile";

const GOALS = [
  {
    value: "CUT",
    title: "Cutting",
    desc: "Turunkan lemak, jaga otot",
    icon: TrendingDown,
  },
  {
    value: "MAINTAIN",
    title: "Maintenance",
    desc: "Jaga berat badan sekarang",
    icon: Scale,
  },
  {
    value: "BULK",
    title: "Bulking",
    desc: "Naikkan massa otot",
    icon: TrendingUp,
  },
] as const;

const RATES = [
  { value: 0.25, title: "Pelan", desc: "±0,25 kg/minggu" },
  { value: 0.5, title: "Standar", desc: "±0,5 kg/minggu" },
];

const ACTIVITIES = [
  {
    value: "SEDENTARY",
    title: "Sedentari",
    desc: "Banyak duduk, jarang olahraga",
  },
  { value: "LIGHT", title: "Ringan", desc: "Olahraga 1-3 kali per minggu" },
  { value: "MODERATE", title: "Sedang", desc: "Olahraga 3-5 kali per minggu" },
  { value: "ACTIVE", title: "Aktif", desc: "Olahraga 6-7 kali per minggu" },
  {
    value: "VERY_ACTIVE",
    title: "Sangat aktif",
    desc: "Latihan berat atau kerja fisik",
  },
] as const;

const TITLES = ["Tujuanmu", "Data tubuh", "Aktivitas", "Target harianmu"];

export default function OnboardingPage() {
  const router = useRouter();

  const [step, setStep] = useState(0);
  const [goal, setGoal] = useState<Goal>("CUT");
  const [rate, setRate] = useState(0.25);
  const [sex, setSex] = useState<Sex | null>(null);
  const [age, setAge] = useState(0);
  const [height, setHeight] = useState(0);
  const [weight, setWeight] = useState(0);
  const [activity, setActivity] = useState<Activity>("LIGHT");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch<ProfileInput | null>("/api/v1/profile").then((res) => {
      const p = res.data;
      if (!res.success || !p) return;
      setGoal(p.goal);
      setRate(p.rateKgPerWeek || 0.25);
      setSex(p.sex);
      setAge(p.age);
      setHeight(p.heightCm);
      setWeight(p.weightKg);
      setActivity(p.activity);

      const w = Number(
        new URLSearchParams(window.location.search).get("weight"),
      );
      if (Number.isFinite(w) && w >= 30 && w <= 250) {
        setWeight(w);
        setStep(1);
      }
    });
  }, []);

  const input: ProfileInput | null = sex
    ? {
        sex,
        age,
        heightCm: height,
        weightKg: weight,
        activity,
        goal,
        rateKgPerWeek: goal === "MAINTAIN" ? 0 : rate,
      }
    : null;

  const problem = input ? validateProfile(input) : "Pilih jenis kelamin dulu";
  const result = input && !problem ? calculateTargets(input) : null;

  function next() {
    if (step === 1 && problem) {
      setError(problem);
      return;
    }
    setError("");
    setStep((s) => s + 1);
  }

  async function save() {
    if (!input || problem) return;
    setSaving(true);
    setError("");
    const res = await apiFetch("/api/v1/profile", {
      method: "PUT",
      body: JSON.stringify(input),
    });
    setSaving(false);

    if (!res.success) {
      setError(res.message);
      return;
    }
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col gap-4 p-4">
      <div className="flex gap-1.5 pt-2">
        {TITLES.map((_, i) => (
          <span
            key={i}
            className={`h-1.5 flex-1 rounded-full ${i <= step ? "bg-inverse" : "bg-line"}`}
          />
        ))}
      </div>

      <div>
        <p className="text-sm text-muted">
          Langkah {step + 1} dari {TITLES.length}
        </p>
        <h1 className="text-3xl font-semibold tracking-tight">
          {TITLES[step]}
        </h1>
      </div>

      <div className="flex flex-1 flex-col gap-3">
        {step === 0 && (
          <>
            {GOALS.map(({ value, title, desc, icon: Icon }) => (
              <ChoiceTile
                key={value}
                selected={goal === value}
                onClick={() => setGoal(value)}
                icon={<Icon size={20} />}
                title={title}
                desc={desc}
              />
            ))}

            {goal !== "MAINTAIN" && (
              <>
                <p className="mt-2 px-1 text-sm font-medium text-muted">
                  Seberapa cepat?
                </p>
                <div className="grid grid-cols-2 gap-3">
                  {RATES.map((r) => (
                    <ChoiceTile
                      key={r.value}
                      selected={rate === r.value}
                      onClick={() => setRate(r.value)}
                      title={r.title}
                      desc={r.desc}
                    />
                  ))}
                </div>
              </>
            )}
          </>
        )}

        {step === 1 && (
          <>
            <div className="grid grid-cols-2 gap-3">
              <ChoiceTile
                selected={sex === "FEMALE"}
                onClick={() => setSex("FEMALE")}
                title="Perempuan"
              />
              <ChoiceTile
                selected={sex === "MALE"}
                onClick={() => setSex("MALE")}
                title="Laki-laki"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <NumberInput
                label="Usia"
                suffix="th"
                value={age}
                onCommit={setAge}
              />
              <NumberInput
                label="Tinggi"
                suffix="cm"
                value={height}
                onCommit={setHeight}
              />
              <div className="col-span-2">
                <NumberInput
                  label="Berat badan"
                  suffix="kg"
                  value={weight}
                  onCommit={setWeight}
                />
              </div>
            </div>
            <p className="px-1 text-xs text-muted">
              Jenis kelamin hanya dipakai untuk rumus kebutuhan kalori. Datamu
              dipakai untuk menghitung targetmu saja.
            </p>
          </>
        )}

        {step === 2 &&
          ACTIVITIES.map((a) => (
            <ChoiceTile
              key={a.value}
              selected={activity === a.value}
              onClick={() => setActivity(a.value)}
              title={a.title}
              desc={a.desc}
            />
          ))}

        {step === 3 && result && (
          <>
            <MacroSummary total={result.targets} title="Target harian" />
            <BentoTile tone="card" className="text-sm text-muted">
              Kebutuhan kalori untuk menjaga berat badan (maintenance) sekitar{" "}
              <b className="text-fg">{result.maintenance} kkal</b> per hari.
              {result.floored &&
                " Target dinaikkan ke batas minimum supaya tetap aman."}
            </BentoTile>
            <p className="px-1 text-xs text-muted">
              Ini perkiraan awal, bukan saran medis. Kalau kamu punya kondisi
              kesehatan tertentu, sedang hamil atau menyusui, konsultasikan dulu
              dengan dokter atau ahli gizi.
            </p>
            <p className="px-1 text-xs text-muted">
              Dengan menyimpan, kamu menyetujui pemrosesan data tubuh dan
              aktivitasmu untuk menghitung target, sesuai{" "}
              <Link href="/privasi" className="underline">
                Kebijakan Privasi
              </Link>
              .
            </p>
          </>
        )}
      </div>

      {(error || (step === 3 && !result && problem)) && (
        <BentoTile tone="rose" className="flex items-start gap-3 text-sm">
          <CircleAlert size={18} className="mt-0.5 shrink-0" />
          {error || problem}
        </BentoTile>
      )}

      <div className="flex items-center gap-3 pb-[env(safe-area-inset-bottom)]">
        {step > 0 && (
          <IconButton
            label="Kembali"
            onClick={() => {
              setError("");
              setStep((s) => s - 1);
            }}
          >
            <ArrowRight size={20} className="rotate-180" />
          </IconButton>
        )}
        <div className="flex-1">
          {step < TITLES.length - 1 ? (
            <Button onClick={next}>
              Lanjut <ArrowRight size={18} />
            </Button>
          ) : (
            <Button onClick={save} disabled={saving || !result}>
              {saving ? (
                <>
                  <Spinner size={18} /> Menyimpan...
                </>
              ) : (
                <>
                  <Check size={18} /> Simpan target
                </>
              )}
            </Button>
          )}
        </div>
      </div>
    </main>
  );
}
