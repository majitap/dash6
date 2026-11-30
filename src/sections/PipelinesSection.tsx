import React, { useMemo, useState } from "react"
import { RotateCcw, Terminal, X } from "lucide-react"
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import { DAILY_PIPELINES, type PipelineRun } from "../data/gitlabData"
import { useAppleDash } from "../store/AppleDashContext"

type RangeKey = "7d" | "14d" | "30d" | "90d"

function fmtSec(sec: number) {
  const m = Math.floor(sec / 60)
  const s = sec % 60
  return m > 0 ? `${m}분 ${s}초` : `${s}초`
}

export function PipelinesSection() {
  const { pipelines, retryPipeline } = useAppleDash()
  const [range, setRange] = useState<RangeKey>("30d")
  const [selectedId, setSelectedId] = useState<number | null>(null)

  const selected: PipelineRun | null = useMemo(
    () => pipelines.find((p) => p.id === selectedId) ?? null,
    [pipelines, selectedId]
  )

  const slice = useMemo(() => {
    const n = range === "7d" ? 7 : range === "14d" ? 14 : range === "30d" ? 30 : 90
    return DAILY_PIPELINES.slice(-n)
  }, [range])

  return (
    <section id="pipelines" className="bg-white py-20 sm:py-28">
      <div className="mx-auto max-w-[1024px] px-5 space-y-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <h2 className="apple-headline text-[36px] sm:text-[48px] text-[#1d1d1f]">
              빌드에서 배포까지.
              <span className="block text-[#6e6e73]">막힘없는 흐름.</span>
            </h2>
          </div>

          {/* Apple Pill Segmented Control */}
          <div className="inline-flex self-start md:self-auto rounded-full bg-[#f5f5f7] p-1">
            {(["7d", "14d", "30d", "90d"] as RangeKey[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setRange(key)}
                className={`rounded-full px-4 py-1.5 text-[13px] font-medium transition-all cursor-pointer ${
                  range === key
                    ? "bg-[#1d1d1f] text-white shadow-xs"
                    : "text-[#6e6e73] hover:text-[#1d1d1f]"
                }`}
              >
                {key.replace("d", "일")}
              </button>
            ))}
          </div>
        </div>

        {/* Clean Apple-Blue Area Chart */}
        <div className="rounded-[28px] bg-[#f5f5f7] p-6 sm:p-8">
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={slice} margin={{ top: 10, right: 8, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="appleBlueArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#0071e3" stopOpacity={0.22} />
                    <stop offset="100%" stopColor="#0071e3" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="rgba(0,0,0,0.06)" vertical={false} />
                <XAxis dataKey="label" tick={{ fill: "#6e6e73", fontSize: 12 }} axisLine={false} tickLine={false} minTickGap={26} />
                <YAxis tick={{ fill: "#6e6e73", fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null
                    const d = payload[0].payload
                    const pct = ((d.success / (d.success + d.failed)) * 100).toFixed(1)
                    return (
                      <div className="rounded-2xl bg-[#1d1d1f] text-white px-4 py-3 text-[12.5px] shadow-xl">
                        <div className="font-mono text-[#a1a1a6] mb-1">{d.date}</div>
                        <div className="font-mono tabular-nums space-y-0.5">
                          <div>성공 {d.success}건 ({pct}%)</div>
                          <div className="text-[#ff453a]">실패 {d.failed}건</div>
                          <div className="text-[#a1a1a6]">P50 {d.p50Min}분</div>
                        </div>
                      </div>
                    )
                  }}
                />
                <Area type="monotone" dataKey="success" stroke="#0071e3" strokeWidth={2.4} fill="url(#appleBlueArea)" />
                <Area type="monotone" dataKey="failed" stroke="#ff3b30" strokeWidth={1.6} fill="none" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Clean Interactive Pipeline List */}
        <div>
          <div className="flex items-baseline justify-between mb-4">
            <h3 className="text-[21px] font-bold tracking-[-0.02em] text-[#1d1d1f]">최근 파이프라인</h3>
            <span className="text-[13px] text-[#6e6e73]">항목을 클릭해 스테이지 DAG와 로그를 확인하세요</span>
          </div>

          <div className="divide-y divide-black/[0.08] border-y border-black/[0.08]">
            {pipelines.map((p) => (
              <div
                key={p.id}
                onClick={() => setSelectedId(p.id)}
                className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-3 hover:bg-[#f5f5f7]/70 px-3 -mx-3 rounded-2xl transition-colors cursor-pointer"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2.5 text-[13px]">
                    <span
                      className={`inline-flex items-center gap-1.5 font-semibold ${
                        p.status === "success"
                          ? "text-[#28a745]"
                          : p.status === "failed"
                          ? "text-[#ff3b30]"
                          : "text-[#0071e3]"
                      }`}
                    >
                      <span
                        className={`size-2 rounded-full ${
                          p.status === "success"
                            ? "bg-[#28a745]"
                            : p.status === "failed"
                            ? "bg-[#ff3b30]"
                            : "bg-[#0071e3] animate-pulse"
                        }`}
                      />
                      {p.status === "success" ? "성공" : p.status === "failed" ? "실패" : "실행 중"}
                    </span>
                    <span className="font-mono font-semibold text-[#1d1d1f]">#{p.id}</span>
                    <span className="font-mono text-[#6e6e73]">{p.projectPath}</span>
                    <span className="font-mono text-[#86868b]">{p.ref}</span>
                  </div>
                  <div className="mt-1 text-[15px] font-medium text-[#1d1d1f] truncate">{p.title}</div>
                </div>

                <div className="flex items-center gap-4 shrink-0" onClick={(e) => e.stopPropagation()}>
                  <div className="text-right text-[13px] text-[#6e6e73] tabular-nums">
                    <div>{p.author}</div>
                    <div className="font-mono text-[12px]">{fmtSec(p.durationSec)}</div>
                  </div>
                  {p.status === "failed" ? (
                    <button
                      type="button"
                      onClick={() => retryPipeline(p.id)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#0071e3] hover:bg-[#0077ed] px-4 py-1.5 text-[13px] font-medium text-white cursor-pointer"
                    >
                      <RotateCcw className="size-3.5" />
                      재실행
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setSelectedId(p.id)}
                      className="rounded-full bg-[#f5f5f7] hover:bg-[#e8e8ed] px-4 py-1.5 text-[13px] font-medium text-[#1d1d1f] cursor-pointer"
                    >
                      상세
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Apple Center Sheet Modal for Pipeline DAG & Console Logs */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/45 backdrop-blur-xs" onClick={() => setSelectedId(null)} />
          <div className="animate-sheet relative z-10 w-full max-w-[680px] max-h-[85vh] overflow-y-auto rounded-[28px] bg-white p-7 sm:p-8 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="font-mono text-[13px] text-[#6e6e73]">
                  #{selected.id} · {selected.projectPath} ({selected.ref})
                </div>
                <h3 className="mt-1 text-[21px] font-bold tracking-[-0.02em] text-[#1d1d1f]">
                  {selected.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                className="flex size-9 items-center justify-center rounded-full bg-[#f5f5f7] text-[#1d1d1f] hover:bg-[#e8e8ed] cursor-pointer"
                aria-label="닫기"
              >
                <X className="size-4" />
              </button>
            </div>

            {/* Stage DAG Grid */}
            <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
              {selected.stages.map((st, idx) => (
                <div key={st.name} className="rounded-2xl bg-[#f5f5f7] p-4">
                  <div className="text-[12px] font-mono text-[#6e6e73]">STAGE {idx + 1}</div>
                  <div className="mt-1 text-[15px] font-bold text-[#1d1d1f]">{st.label}</div>
                  <div
                    className={`mt-2 text-[13px] font-semibold ${
                      st.status === "success"
                        ? "text-[#28a745]"
                        : st.status === "failed"
                        ? "text-[#ff3b30]"
                        : st.status === "running"
                        ? "text-[#0071e3]"
                        : "text-[#86868b]"
                    }`}
                  >
                    {st.status === "success"
                      ? `통과 · ${fmtSec(st.durationSec)}`
                      : st.status === "failed"
                      ? "실패"
                      : st.status === "running"
                      ? "실행 중"
                      : "대기/스킵"}
                  </div>
                </div>
              ))}
            </div>

            {/* Console Log */}
            <div className="mt-6">
              <div className="flex items-center gap-2 text-[13px] font-semibold text-[#1d1d1f] mb-2">
                <Terminal className="size-4 text-[#6e6e73]" />
                콘솔 로그 ({selected.runnerTag})
              </div>
              <div className="rounded-2xl bg-[#000000] p-4 font-mono text-[12.5px] leading-relaxed text-[#d2d2d7] overflow-x-auto">
                {selected.logSnippet.map((line, i) => (
                  <div
                    key={i}
                    className={
                      line.includes("FAILED") || line.includes("ERROR") || line.includes("CRITICAL")
                        ? "text-[#ff453a] font-semibold"
                        : line.includes("succeeded")
                        ? "text-[#30d158]"
                        : ""
                    }
                  >
                    {line}
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-3">
              {selected.status === "failed" && (
                <button
                  type="button"
                  onClick={() => retryPipeline(selected.id)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#0071e3] hover:bg-[#0077ed] px-5 py-2.5 text-[14px] font-medium text-white cursor-pointer"
                >
                  <RotateCcw className="size-4" />
                  실패 잡 재실행
                </button>
              )}
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                className="rounded-full bg-[#f5f5f7] hover:bg-[#e8e8ed] px-5 py-2.5 text-[14px] font-medium text-[#1d1d1f] cursor-pointer"
              >
                닫기
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
