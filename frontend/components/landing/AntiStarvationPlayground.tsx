"use client";

import * as React from "react";
import { Play, Pause, RotateCcw, ShieldCheck, Sparkles, TrendingUp, CheckCircle2, AlertCircle } from "lucide-react";

export function AntiStarvationPlayground() {
  const [minutesWaiting, setMinutesWaiting] = React.useState<number>(0);
  const [isPlaying, setIsPlaying] = React.useState<boolean>(false);

  // Auto-play simulation loop
  React.useEffect(() => {
    if (!isPlaying) return;

    const timer = setInterval(() => {
      setMinutesWaiting((prev) => {
        if (prev >= 115) {
          setIsPlaying(false);
          return 115;
        }
        return prev + 1;
      });
    }, 120);

    return () => clearInterval(timer);
  }, [isPlaying]);

  // Scores
  // P3 routine base score = 100, aging rate = 2.05 pts/min
  const p3Score = 100 + 2.05 * minutesWaiting;
  const p2Score = 200; // Fresh P2 scheduled base
  const p1Score = 300; // Fresh P1 urgent base

  const hasCrossedP2 = p3Score >= p2Score;
  const hasCrossedP1 = p3Score >= p1Score;

  const setPreset = (mins: number) => {
    setIsPlaying(false);
    setMinutesWaiting(mins);
  };

  return (
    <section id="anti-starvation" className="py-20 bg-white border-b border-slate-200">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3 mb-12">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3.5 py-1 text-xs font-semibold text-indigo-700">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Mathematical Queue Fairness</span>
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Interactive Anti-Starvation Simulator
          </h2>
          <p className="text-sm sm:text-base text-slate-600">
            In standard priority queues, low-priority patients can wait indefinitely if emergencies
            keep arriving. MediQueue solves this with an aging gradient of{" "}
            <span className="font-semibold text-slate-800">
              &lambda;<sub>age</sub> = 2.05 pts/min
            </span>
            . Move the slider to watch the mathematical proof in action.
          </p>
        </div>

        {/* Playground Card */}
        <div className="mx-auto max-w-4xl rounded-2xl border border-slate-200 bg-slate-50/70 p-6 sm:p-8 shadow-sm">
          {/* Controls Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-6 border-b border-slate-200">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
                Elapsed Patient Waiting Time
              </span>
              <div className="text-3xl font-black font-mono text-indigo-600">
                {minutesWaiting} <span className="text-base font-medium text-slate-500">minutes</span>
              </div>
            </div>

            {/* Simulation buttons */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsPlaying(!isPlaying)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs px-4 py-2.5 transition-all shadow-sm active:scale-95"
              >
                {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                <span>{isPlaying ? "Pause Simulation" : "Auto-Play Aging"}</span>
              </button>

              <button
                type="button"
                onClick={() => setPreset(0)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 font-medium text-xs px-3 py-2.5 transition-all"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
            </div>
          </div>

          {/* Interactive Slider */}
          <div className="py-6 space-y-2">
            <div className="flex justify-between text-xs font-semibold text-slate-600">
              <span>0 min (Fresh arrival)</span>
              <span className="text-blue-600 font-bold">48.8m (Overtakes Scheduled)</span>
              <span className="text-indigo-600 font-bold">97.6m (Anti-Starvation Threshold)</span>
              <span>120 min</span>
            </div>

            <input
              type="range"
              min="0"
              max="120"
              value={minutesWaiting}
              onChange={(e) => {
                setIsPlaying(false);
                setMinutesWaiting(Number(e.target.value));
              }}
              className="w-full h-3 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
            />

            {/* Preset jump chips */}
            <div className="flex flex-wrap gap-2 pt-2">
              <span className="text-xs font-medium text-slate-500 self-center">Quick Scenarios:</span>
              <button
                type="button"
                onClick={() => setPreset(0)}
                className={`text-xs px-2.5 py-1 rounded-lg border transition-all ${
                  minutesWaiting === 0
                    ? "bg-indigo-600 text-white border-indigo-600"
                    : "bg-white text-slate-700 border-slate-200 hover:bg-slate-100"
                }`}
              >
                0m (Initial P3)
              </button>
              <button
                type="button"
                onClick={() => setPreset(30)}
                className={`text-xs px-2.5 py-1 rounded-lg border transition-all ${
                  minutesWaiting === 30
                    ? "bg-indigo-600 text-white border-indigo-600"
                    : "bg-white text-slate-700 border-slate-200 hover:bg-slate-100"
                }`}
              >
                30m (Routine Wait)
              </button>
              <button
                type="button"
                onClick={() => setPreset(49)}
                className={`text-xs px-2.5 py-1 rounded-lg border transition-all ${
                  minutesWaiting === 49
                    ? "bg-indigo-600 text-white border-indigo-600"
                    : "bg-white text-slate-700 border-slate-200 hover:bg-slate-100"
                }`}
              >
                49m (Crosses P2)
              </button>
              <button
                type="button"
                onClick={() => setPreset(98)}
                className={`text-xs px-2.5 py-1 rounded-lg border transition-all ${
                  minutesWaiting === 98
                    ? "bg-indigo-600 text-white border-indigo-600"
                    : "bg-white text-slate-700 border-slate-200 hover:bg-slate-100"
                }`}
              >
                98m (Crosses Fresh P1!)
              </button>
            </div>
          </div>

          {/* Live Score Comparison Bars */}
          <div className="space-y-4 pt-4 border-t border-slate-200">
            {/* P3 Routine Patient Dynamic Score */}
            <div className="bg-white rounded-xl p-4 border border-indigo-200 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full bg-indigo-600" />
                  <span className="text-sm font-bold text-slate-900">
                    Patient A: Routine Walk-in (P3)
                  </span>
                  <span className="text-xs text-slate-500">
                    Waiting {minutesWaiting} mins (Base 100 + {p3Score - 100} aging)
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-xl font-black font-mono text-indigo-600">
                    {p3Score.toFixed(1)} pts
                  </span>
                </div>
              </div>

              {/* Progress bar */}
              <div className="h-4 w-full rounded-full bg-slate-100 overflow-hidden border border-slate-200">
                <div
                  className="h-full bg-gradient-to-r from-blue-500 to-indigo-600 transition-all duration-150"
                  style={{ width: `${Math.min(100, (p3Score / 400) * 100)}%` }}
                />
              </div>
            </div>

            {/* P2 Scheduled Patient Baseline */}
            <div className="bg-white rounded-xl p-3.5 border border-slate-200">
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full bg-blue-500" />
                  <span className="text-xs font-bold text-slate-700">
                    Patient B: Newly Arrived Scheduled Appointment (P2)
                  </span>
                </div>
                <span className="font-mono text-xs font-bold text-blue-700">200.0 pts (Base)</span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                <div className="h-full bg-blue-400" style={{ width: "50%" }} />
              </div>
            </div>

            {/* P1 Urgent Patient Baseline */}
            <div className="bg-white rounded-xl p-3.5 border border-slate-200">
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full bg-amber-500" />
                  <span className="text-xs font-bold text-slate-700">
                    Patient C: Newly Arrived Urgent Case (P1)
                  </span>
                </div>
                <span className="font-mono text-xs font-bold text-amber-700">300.0 pts (Base)</span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                <div className="h-full bg-amber-400" style={{ width: "75%" }} />
              </div>
            </div>
          </div>

          {/* Dynamic Status Callout Alert */}
          <div className="mt-6">
            {hasCrossedP1 ? (
              <div className="flex items-start gap-3 rounded-xl bg-emerald-50 border border-emerald-300 p-4 text-emerald-900 animate-fade-in shadow-xs">
                <Sparkles className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                <div className="text-xs space-y-1">
                  <h4 className="font-bold text-sm text-emerald-950">
                    🎉 Anti-Starvation Theorem Proven! (t = {minutesWaiting} mins)
                  </h4>
                  <p className="leading-relaxed">
                    Patient A has accumulated {p3Score.toFixed(1)} points. By law of aging fairness,
                    this routine patient now strictly outranks fresh Urgent (P1, 300 pts) arrivals and
                    is guaranteed dispatch to the next available consultation room.
                  </p>
                </div>
              </div>
            ) : hasCrossedP2 ? (
              <div className="flex items-start gap-3 rounded-xl bg-blue-50 border border-blue-300 p-4 text-blue-900 animate-fade-in shadow-xs">
                <TrendingUp className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" />
                <div className="text-xs space-y-1">
                  <h4 className="font-bold text-sm text-blue-950">
                    Priority Escalation Active (t = {minutesWaiting} mins)
                  </h4>
                  <p className="leading-relaxed">
                    Patient A has reached {p3Score.toFixed(1)} points, successfully overtaking fresh
                    Scheduled (P2, 200 pts) entries. At 97.6 minutes, they will surpass newly arrived
                    urgent cases.
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex items-start gap-3 rounded-xl bg-slate-100 border border-slate-200 p-4 text-slate-700 text-xs">
                <AlertCircle className="h-5 w-5 text-slate-500 shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  Patient A is currently triaged below higher-priority arrivals. Score is incrementing
                  at +2.05 points every elapsed minute until priority escalation takes effect.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
