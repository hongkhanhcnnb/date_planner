"use client";

import { FormEvent, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

type Plan = {
  date: string;
  activity: string;
  activityCustom: string;
  time: string;
  dinnerType: string;
  dinnerDetail: string;
  dinnerCustom: string;
  dresscode: string;
  giftCategory: string;
  giftCustom: string;
  note: string;
  email: string;
};

type DresscodeOption = {
  name: string;
  value: string;
  colors: string[];
};

const initialPlan: Plan = {
  date: "2026-07-10",
  activity: "",
  activityCustom: "",
  time: "",
  dinnerType: "",
  dinnerDetail: "",
  dinnerCustom: "",
  dresscode: "",
  giftCategory: "",
  giftCustom: "",
  note: "",
  email: "",
};

const activities = [
  "Pottery workshop",
  "Perfume workshop",
  "Baking workshop",
  "Teddy bear workshop",
  "Candle workshop",
  "Cafe",
  "Museum",
  "Other",
];

const dinnerTypes = ["Buffet", "À la carte"];
const buffetOptions = ["Hotpot", "BBQ", "Hotpot & BBQ"];
const alaCarteOptions = ["Steak", "Pizza", "Korean food", "Japanese food", "Other"];

const dresscodes: DresscodeOption[] = [
  { name: "White", value: "White", colors: ["#ffffff"] },
  { name: "Black", value: "Black", colors: ["#111827"] },
  { name: "Beige / Brown", value: "Beige / Brown", colors: ["#e8d8bd", "#8b5e34"] },
  { name: "Pink", value: "Pink", colors: ["#f9a8d4"] },
  { name: "Blue / Denim", value: "Blue / Denim", colors: ["#93c5fd", "#1d4ed8"] },
  { name: "Pastel", value: "Pastel", colors: ["#fecdd3", "#bfdbfe", "#bbf7d0", "#fde68a"] },
  { name: "Neutral", value: "Neutral", colors: ["#f5f5f4", "#a8a29e", "#44403c"] },
  { name: "Free choice", value: "Free choice", colors: ["#f472b6", "#60a5fa", "#34d399", "#facc15"] },
];

const gifts = [
  "Clothes",
  "Accessories",
  "Tech item",
  "Cosmetics / skincare",
  "Book / decor",
  "Bag / wallet",
  "Flowers",
  "Other",
];

function formatDate(value: string) {
  if (!value) return "Not selected";
  const [year, month, day] = value.split("-");
  return `${day}/${month}/${year}`;
}

function OptionButton({ label, selected, onClick }: { label: string; selected: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`option-card rounded-3xl border px-5 py-4 text-left font-semibold ${
        selected
          ? "border-pink-500 bg-pink-100 text-pink-800 shadow-soft"
          : "border-pink-100 bg-white/75 text-pink-950"
      }`}
    >
      {label}
    </button>
  );
}

function TextInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className="w-full rounded-2xl border border-pink-100 bg-white/85 px-4 py-3 outline-none ring-pink-200 transition focus:ring-4"
    />
  );
}

function DresscodeButton({ option, selected, onClick }: { option: DresscodeOption; selected: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={option.name}
      title={option.name}
      className={`option-card rounded-3xl border bg-white/80 p-4 text-left ${
        selected ? "border-pink-500 shadow-soft ring-4 ring-pink-100" : "border-pink-100"
      }`}
    >
      <div className="flex gap-2">
        {option.colors.map((color, index) => (
          <span
            key={`${option.value}-${color}-${index}`}
            className="h-12 flex-1 rounded-2xl border border-black/10"
            style={{ backgroundColor: color }}
          />
        ))}
      </div>
      <p className="mt-3 text-center text-sm font-bold text-pink-900">{option.name}</p>
    </button>
  );
}

function Shell({ children, step, total }: { children: React.ReactNode; step: number; total: number }) {
  return (
    <main className="min-h-screen px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <div className="mb-5 flex items-center justify-between text-sm font-semibold text-pink-700">
          <span>Plan Our Date</span>
          <span>Step {step}/{total}</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-white/70">
          <div className="h-full rounded-full bg-pink-500 transition-all" style={{ width: `${(step / total) * 100}%` }} />
        </div>
        <section className="glass mt-6 rounded-[2rem] p-6 shadow-soft sm:p-10">{children}</section>
      </div>
    </main>
  );
}

export default function Home() {
  const [step, setStep] = useState(1);
  const [plan, setPlan] = useState<Plan>(initialPlan);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const total = 7;

  const finalActivity = plan.activity === "Other" ? plan.activityCustom : plan.activity;
  const finalDinner = plan.dinnerDetail === "Other" ? plan.dinnerCustom : plan.dinnerDetail;
  const finalGift = plan.giftCategory === "Other" ? plan.giftCustom : plan.giftCategory;

  const canNext = useMemo(() => {
    if (step === 2) return Boolean(plan.date);
    if (step === 3) return Boolean(plan.activity && plan.time && (plan.activity !== "Other" || plan.activityCustom));
    if (step === 4) return Boolean(plan.dinnerType && plan.dinnerDetail && (plan.dinnerDetail !== "Other" || plan.dinnerCustom));
    if (step === 5) return Boolean(plan.dresscode);
    if (step === 6) return Boolean(plan.giftCategory && (plan.giftCategory !== "Other" || plan.giftCustom));
    return true;
  }, [plan, step]);

  function update<K extends keyof Plan>(key: K, value: Plan[K]) {
    setPlan((prev) => ({ ...prev, [key]: value }));
  }

  async function submitPlan(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const response = await fetch("/api/send-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...plan,
          date: formatDate(plan.date),
          finalActivity,
          finalDinner,
          finalGift,
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data?.error || "Could not send the email.");
      setMessage("Plan confirmed. The confirmation email has been sent.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Something went wrong while sending the email.");
    } finally {
      setLoading(false);
    }
  }

  const navigation = (
    <div className="mt-8 flex items-center justify-between gap-3">
      <button
        type="button"
        onClick={() => setStep((s) => Math.max(1, s - 1))}
        className="rounded-full border border-pink-200 bg-white/70 px-5 py-3 font-bold text-pink-700 disabled:opacity-40"
        disabled={step === 1 || loading}
      >
        Back
      </button>
      {step < total && (
        <button
          type="button"
          onClick={() => setStep((s) => Math.min(total, s + 1))}
          disabled={!canNext}
          className="rounded-full bg-pink-600 px-6 py-3 font-bold text-white shadow-soft disabled:cursor-not-allowed disabled:bg-pink-200"
        >
          Continue
        </button>
      )}
    </div>
  );

  return (
    <Shell step={step} total={total}>
      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.div key="intro" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }}>
            <div className="bg-romantic -m-6 min-h-[560px] rounded-[2rem] p-6 sm:-m-10 sm:p-10">
              <div className="flex min-h-[500px] items-center">
                <div className="max-w-xl rounded-[2rem] bg-white/78 p-7 shadow-soft backdrop-blur-md sm:p-10">
                  <p className="mb-3 text-sm font-bold uppercase tracking-[0.35em] text-pink-600">Date planner</p>
                  <h1 className="text-4xl font-black leading-tight text-pink-950 sm:text-6xl">Pick a plan for our date</h1>
                  <p className="mt-5 text-lg leading-8 text-pink-900">Choose what works best for you. I will prepare the rest.</p>
                  <button onClick={() => setStep(2)} className="mt-8 rounded-full bg-pink-600 px-8 py-4 text-lg font-black text-white shadow-soft">
                    Start planning
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div key="date" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }}>
            <h2 className="text-3xl font-black text-pink-950">Choose a date</h2>
            <p className="mt-2 text-pink-800">July 10 is suggested, but you can choose another day.</p>
            <div className="mt-6 rounded-3xl bg-white/70 p-5">
              <label className="text-sm font-bold uppercase tracking-[0.25em] text-pink-600">Selected date</label>
              <TextInput type="date" value={plan.date} onChange={(e) => update("date", e.target.value)} />
              <p className="mt-3 text-sm font-semibold text-pink-800">Current choice: {formatDate(plan.date)}</p>
            </div>
            <div className="mt-6 rounded-3xl bg-white/70 p-5">
              <div className="mb-4 text-center text-2xl font-black text-pink-900">July 2026</div>
              <div className="grid grid-cols-7 gap-2 text-center text-sm font-bold text-pink-700">
                {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => <div key={d}>{d}</div>)}
              </div>
              <div className="mt-3 grid grid-cols-7 gap-2">
                {Array.from({ length: 33 }).map((_, i) => {
                  const day = i - 1;
                  if (i < 2) return <div key={i} />;
                  if (day > 31) return <div key={i} />;
                  const value = `2026-07-${String(day).padStart(2, "0")}`;
                  const isSuggested = day === 10;
                  const isSelected = plan.date === value;
                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() => update("date", value)}
                      className={`calendar-cell rounded-full font-black transition ${
                        isSelected
                          ? "border-4 border-pink-600 bg-pink-100 text-pink-700 shadow-soft"
                          : isSuggested
                            ? "border-4 border-red-500 bg-white/90 text-red-600"
                            : "bg-white/80 text-pink-900 hover:bg-pink-50"
                      }`}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>
            </div>
            {navigation}
          </motion.div>
        )}

        {step === 3 && (
          <motion.div key="activity" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }}>
            <h2 className="text-3xl font-black text-pink-950">Choose an activity</h2>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {activities.map((item) => <OptionButton key={item} label={item} selected={plan.activity === item} onClick={() => update("activity", item)} />)}
            </div>
            {plan.activity === "Other" && <div className="mt-4"><TextInput placeholder="Type another activity" value={plan.activityCustom} onChange={(e) => update("activityCustom", e.target.value)} /></div>}
            <h3 className="mt-8 text-xl font-black text-pink-950">Preferred time</h3>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {["Morning", "Afternoon"].map((item) => <OptionButton key={item} label={item} selected={plan.time === item} onClick={() => update("time", item)} />)}
            </div>
            {navigation}
          </motion.div>
        )}

        {step === 4 && (
          <motion.div key="dinner" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }}>
            <h2 className="text-3xl font-black text-pink-950">Choose dinner</h2>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {dinnerTypes.map((item) => <OptionButton key={item} label={item} selected={plan.dinnerType === item} onClick={() => { update("dinnerType", item); update("dinnerDetail", ""); }} />)}
            </div>
            {plan.dinnerType && (
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {(plan.dinnerType === "Buffet" ? buffetOptions : alaCarteOptions).map((item) => <OptionButton key={item} label={item} selected={plan.dinnerDetail === item} onClick={() => update("dinnerDetail", item)} />)}
              </div>
            )}
            {plan.dinnerDetail === "Other" && <div className="mt-4"><TextInput placeholder="Type another dinner option" value={plan.dinnerCustom} onChange={(e) => update("dinnerCustom", e.target.value)} /></div>}
            {navigation}
          </motion.div>
        )}

        {step === 5 && (
          <motion.div key="dress" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }}>
            <h2 className="text-3xl font-black text-pink-950">Choose a dress code</h2>
            <p className="mt-2 text-pink-800">Pick by color. The selected color will be included in the final plan.</p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {dresscodes.map((item) => <DresscodeButton key={item.value} option={item} selected={plan.dresscode === item.value} onClick={() => update("dresscode", item.value)} />)}
            </div>
            {navigation}
          </motion.div>
        )}

        {step === 6 && (
          <motion.div key="gift" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }}>
            <h2 className="text-3xl font-black text-pink-950">Choose a gift category</h2>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {gifts.map((item) => <OptionButton key={item} label={item} selected={plan.giftCategory === item} onClick={() => update("giftCategory", item)} />)}
            </div>
            {plan.giftCategory === "Other" && <div className="mt-4"><TextInput placeholder="Type another gift idea" value={plan.giftCustom} onChange={(e) => update("giftCustom", e.target.value)} /></div>}
            {navigation}
          </motion.div>
        )}

        {step === 7 && (
          <motion.form key="confirm" onSubmit={submitPlan} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }}>
            <h2 className="text-3xl font-black text-pink-950">Confirm the plan</h2>
            <div className="mt-6 space-y-3 rounded-3xl bg-white/75 p-5 text-pink-950">
              <p><b>Date:</b> {formatDate(plan.date)}</p>
              <p><b>Activity:</b> {finalActivity || "Not selected"}</p>
              <p><b>Time:</b> {plan.time || "Not selected"}</p>
              <p><b>Dinner:</b> {plan.dinnerType} - {finalDinner}</p>
              <p><b>Dress code:</b> {plan.dresscode}</p>
              <p><b>Gift category:</b> {finalGift}</p>
            </div>
            <div className="mt-5 grid gap-4">
              <TextInput required type="email" placeholder="Enter your email to receive the plan" value={plan.email} onChange={(e) => update("email", e.target.value)} />
              <textarea
                placeholder="Any extra notes for me?"
                value={plan.note}
                onChange={(e) => update("note", e.target.value)}
                className="min-h-28 w-full rounded-2xl border border-pink-100 bg-white/85 px-4 py-3 outline-none ring-pink-200 transition focus:ring-4"
              />
            </div>
            <div className="mt-8 flex items-center justify-between gap-3">
              <button type="button" onClick={() => setStep(6)} className="rounded-full border border-pink-200 bg-white/70 px-5 py-3 font-bold text-pink-700" disabled={loading}>Back</button>
              <button type="submit" disabled={loading || !plan.email} className="rounded-full bg-pink-600 px-6 py-3 font-bold text-white shadow-soft disabled:bg-pink-200">
                {loading ? "Sending..." : "Send plan to him"}
              </button>
            </div>
            {message && <p className="mt-5 rounded-2xl bg-pink-50 p-4 font-bold text-pink-800">{message}</p>}
          </motion.form>
        )}
      </AnimatePresence>
    </Shell>
  );
}
