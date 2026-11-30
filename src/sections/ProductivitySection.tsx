import React, { useMemo, useState } from "react"
import { X } from "lucide-react"
import {
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from "recharts"
import {
  ENGINEER_PROFILES,
  TEAM_METRICS,
  type EngineerImpact,
  type QuadrantType,
} from "../data/gitlabData"
import { useAppleDash } from "../store/AppleDashContext"

type ProdTab = "teams" | "quadrant" | "watch"

const QUAD_STYLE: Record<QuadrantType, { label: string; color: string }> = {
  ace: { label: "핵심 에이스", color: "#2997ff" },
  hero: { label: "언성 히어로", color: "#30d158" },
  solo: { label: "솔로 빌더", color: "#ff9f0a" },
  quiet: { label: "저활동 확인", color: "#ff453a" },
}

export function ProductivitySection() {
  const { notify } = useAppleDash()
  const [tab, setTab] = useState<ProdTab>("teams")
  const [selected, setSelected] = useState<EngineerImpact | null>(null)

  const quietList = useMemo(() => ENGINEER_PROFILES.filter((e) => e.quadrant === "quiet"), [])
  const gamingList = useMemo(
    () => ENGINEER_PROFILES.filter((e) => e.tinyCommitRatioPct >= 30 || e.rubberStampPct >= 25),
    []
  )
  const burnoutList = useMemo(
    () => ENGINEER_PROFILES.filter((e) => e.afterHoursPct >= 20).sort((a, b) => b.afterHoursPct - a.afterHoursPct),
    []
  )

  return (
    <section id="productivity" className="relative overflow-hidden bg-[#000000] text-[#f5f5f7] py-20 sm:py-28">
      {/* Studio Optical Glass Prism Backdrop */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[420px] overflow-hidden opacity-45">
        <img
          src={`${import.meta.env.BASE_URL}images/glass-prism.jpg`}
          alt=""
          aria-hidden="true"
          className="w-full h-full object-cover object-center select-none"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#000000]/40 via-[#000000]/65 to-[#000000]" />
      </div>

      <div className="relative z-10 mx-auto max-w-[1024px] px-5 space-y-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-[660px]">
            <h2 className="apple-headline text-[36px] sm:text-[48px] text-white">
              커밋 수가 아닌,
              <span className="block text-[#a1a1a6]">진짜 프로덕션의 임팩트.</span>
            </h2>
          </div>

          {/* Apple Dark Pill Switcher */}
          <div className="inline-flex self-start md:self-auto flex-wrap rounded-full bg-white/[0.1] p-1 backdrop-blur-md">
            {(
              [
                ["teams", "팀별 기여"],
                ["quadrant", "활동 4사분면"],
                ["watch", "저활동 · 허수 · 번아웃"],
              ] as [ProdTab, string][]
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => setTab(k)}
                className={`rounded-full px-4 py-1.5 text-[13px] font-medium whitespace-nowrap transition-all cursor-pointer ${
                  tab === k ? "bg-white text-black" : "text-[#d2d2d7] hover:text-white"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Tab 1: 팀별 프로덕션 기여 & 투자 믹스 */}
        {tab === "teams" && (
          <div className="space-y-6">
            {/* 4 Weekly Awards Tiles */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { title: "프로덕션 MVP", name: "박서연", dept: "프론트엔드팀", stat: "임팩트 94점 · 생존율 96.4%" },
                { title: "리뷰 소방수", name: "이준호", dept: "플랫폼팀", stat: "리뷰 58건 · 응답 1.8시간" },
                { title: "코드 청소부", name: "송하은", dept: "프론트엔드팀", stat: "순 삭제 -2,160줄" },
                { title: "심야의 수호자", name: "강태훈", dept: "SRE팀", stat: "S1 초동 대응 · MTTR 26분" },
              ].map((aw) => (
                <div key={aw.title} className="rounded-[24px] bg-[#161617] border border-white/[0.08] p-6">
                  <div className="text-[12.5px] font-medium text-[#86868b]">{aw.title}</div>
                  <div className="mt-2 text-[22px] font-bold tracking-[-0.02em] text-white">{aw.name}</div>
                  <div className="text-[13px] text-[#a1a1a6]">{aw.dept}</div>
                  <div className="mt-3 font-mono text-[12.5px] text-[#2997ff]">{aw.stat}</div>
                </div>
              ))}
            </div>

            {/* Team Ranking & Investment Mix */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 rounded-[28px] bg-[#161617] border border-white/[0.08] p-7 overflow-x-auto">
                <h3 className="text-[18px] font-bold text-white mb-5">팀별 프로덕션 기여 순위</h3>
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-white/[0.1] text-[12.5px] text-[#86868b]">
                      <th className="py-2.5 pr-3 font-medium">팀</th>
                      <th className="py-2.5 px-3 text-right font-medium">임팩트</th>
                      <th className="py-2.5 px-3 text-right font-medium">주간 배포</th>
                      <th className="py-2.5 px-3 text-right font-medium">실패율</th>
                      <th className="py-2.5 pl-3 text-right font-medium">생존율</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.07] text-[14px] tabular-nums">
                    {TEAM_METRICS.map((t, idx) => (
                      <tr key={t.team}>
                        <td className="py-3.5 pr-3">
                          <span className="font-mono text-[#86868b] mr-2">{idx + 1}</span>
                          <span className="font-semibold text-white">{t.team}</span>
                        </td>
                        <td className="py-3.5 px-3 text-right font-mono font-bold text-[#2997ff]">{t.prodImpactScore}</td>
                        <td className="py-3.5 px-3 text-right font-mono text-[#d2d2d7]">{t.weeklyDeploys}회</td>
                        <td className={`py-3.5 px-3 text-right font-mono ${t.changeFailurePct > 6 ? "text-[#ff453a] font-semibold" : "text-[#a1a1a6]"}`}>
                          {t.changeFailurePct}%
                        </td>
                        <td className="py-3.5 pl-3 text-right font-mono text-[#30d158]">{t.codeSurvivalPct}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="lg:col-span-5 rounded-[28px] bg-[#161617] border border-white/[0.08] p-7">
                <div className="flex items-center justify-between mb-5">
                  <h3 className="text-[18px] font-bold text-white">투자 믹스</h3>
                  <div className="flex gap-2.5 text-[11.5px] text-[#a1a1a6]">
                    <span><span className="inline-block size-2 rounded-full bg-[#2997ff] mr-1" />기능</span>
                    <span><span className="inline-block size-2 rounded-full bg-[#ff9f0a] mr-1" />버그</span>
                    <span><span className="inline-block size-2 rounded-full bg-[#30d158] mr-1" />개선</span>
                  </div>
                </div>
                <div className="space-y-4">
                  {TEAM_METRICS.map((t) => (
                    <div key={t.team}>
                      <div className="flex justify-between text-[13px] mb-1.5">
                        <span className="font-medium text-white">{t.team}</span>
                        <span className="font-mono text-[#86868b]">기능 {t.mix.feat}% · 버그 {t.mix.fix}%</span>
                      </div>
                      <div className="flex h-2 w-full overflow-hidden rounded-full bg-white/10 gap-[2px]">
                        <div style={{ width: `${t.mix.feat}%` }} className="bg-[#2997ff]" />
                        <div style={{ width: `${t.mix.fix}%` }} className="bg-[#ff9f0a]" />
                        <div style={{ width: `${t.mix.refactor}%` }} className="bg-[#30d158]" />
                        <div style={{ width: `${t.mix.infra}%` }} className="bg-white/30" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: 활동 4사분면 */}
        {tab === "quadrant" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 rounded-[28px] bg-[#161617] border border-white/[0.08] p-7">
              <div className="flex items-baseline justify-between mb-4">
                <h3 className="text-[18px] font-bold text-white">생산 임팩트 × 리뷰 협업 4사분면</h3>
                <span className="text-[12.5px] text-[#86868b]">점을 클릭해 상세 분석</span>
              </div>
              <div className="relative h-[330px] w-full">
                <div className="pointer-events-none absolute top-2 left-12 z-10 text-[12px] text-[#30d158]">언성 히어로</div>
                <div className="pointer-events-none absolute top-2 right-3 z-10 text-[12px] font-semibold text-[#2997ff]">핵심 에이스</div>
                <div className="pointer-events-none absolute bottom-12 left-12 z-10 text-[12px] text-[#ff453a]">저활동</div>
                <div className="pointer-events-none absolute bottom-12 right-3 z-10 text-[12px] text-[#ff9f0a]">솔로 빌더</div>

                <ResponsiveContainer width="100%" height="100%">
                  <ScatterChart margin={{ top: 20, right: 14, bottom: 18, left: -12 }}>
                    <CartesianGrid strokeDasharray="2 3" stroke="rgba(255,255,255,0.08)" />
                    <XAxis type="number" dataKey="productionImpactScore" domain={[0, 100]} tick={{ fill: "#86868b", fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis type="number" dataKey="reviewCollabScore" domain={[0, 100]} tick={{ fill: "#86868b", fontSize: 12 }} axisLine={false} tickLine={false} />
                    <ZAxis type="number" dataKey="prodDeploys30d" range={[80, 240]} />
                    <ReferenceLine x={55} stroke="rgba(255,255,255,0.16)" strokeDasharray="4 4" />
                    <ReferenceLine y={55} stroke="rgba(255,255,255,0.16)" strokeDasharray="4 4" />
                    <Tooltip
                      cursor={{ strokeDasharray: "3 3" }}
                      content={({ active, payload }) => {
                        if (!active || !payload?.length) return null
                        const p = payload[0].payload as EngineerImpact
                        return (
                          <div className="rounded-2xl bg-[#000000] border border-white/15 px-4 py-3 text-[12.5px] font-mono">
                            <div className="font-sans font-semibold text-white mb-1">{p.name} · {p.department}</div>
                            <div className="text-[#d2d2d7]">임팩트 {p.productionImpactScore} · 리뷰 {p.reviewCollabScore}</div>
                            <div className="text-[#30d158]">생존율 {p.codeSurvivalPct}%</div>
                          </div>
                        )
                      }}
                    />
                    <Scatter
                      data={ENGINEER_PROFILES}
                      onClick={(n) => n?.payload && setSelected(n.payload as EngineerImpact)}
                      className="cursor-pointer"
                    >
                      {ENGINEER_PROFILES.map((e) => (
                        <Cell key={e.id} fill={QUAD_STYLE[e.quadrant].color} fillOpacity={0.92} />
                      ))}
                    </Scatter>
                  </ScatterChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="lg:col-span-5 rounded-[28px] bg-[#161617] border border-white/[0.08] p-7">
              <h3 className="text-[18px] font-bold text-white mb-4">개인별 임팩트 순위</h3>
              <div className="apple-scroll-dark max-h-[340px] overflow-y-auto pr-1 divide-y divide-white/[0.08]">
                {[...ENGINEER_PROFILES]
                  .sort((a, b) => b.productionImpactScore - a.productionImpactScore)
                  .map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setSelected(p)}
                      className="w-full py-3 flex items-center justify-between gap-3 text-left hover:bg-white/[0.04] px-2 -mx-2 rounded-xl transition-colors cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="text-[14px] font-semibold text-white">
                          {p.name} <span className="font-normal text-[12.5px] text-[#86868b]">{p.department}</span>
                        </div>
                        <div className="text-[12px] text-[#a1a1a6] truncate">{p.statusNote}</div>
                      </div>
                      <span
                        className="font-mono text-[15px] font-bold tabular-nums shrink-0"
                        style={{ color: QUAD_STYLE[p.quadrant].color }}
                      >
                        {p.productionImpactScore}
                      </span>
                    </button>
                  ))}
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: 저활동 · 허수 커밋 · 번아웃 */}
        {tab === "watch" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="rounded-[28px] bg-[#161617] border border-white/[0.08] p-6 space-y-4">
              <h3 className="text-[17px] font-bold text-white">저활동 워치리스트</h3>
              <div className="divide-y divide-white/[0.08]">
                {quietList.map((p) => (
                  <div key={p.id} className="py-3.5 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-white">{p.name}</span>
                      <span className="text-[12px] text-[#ff9f0a]">{p.statusNote}</span>
                    </div>
                    <div className="font-mono text-[12px] text-[#86868b]">
                      30일 배포 {p.prodDeploys30d}회 · 머지 {p.mergedMRs30d}건 · 리뷰 {p.reviewsGiven30d}건
                    </div>
                    <button
                      type="button"
                      onClick={() => notify(`${p.name}님 1:1 체크인이 등록되었습니다.`)}
                      className="text-[12.5px] font-medium text-[#2997ff] hover:underline cursor-pointer"
                    >
                      1:1 체크인 등록 →
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-[28px] bg-[#161617] border border-white/[0.08] p-6 space-y-4">
              <h3 className="text-[17px] font-bold text-white">허수 커밋 · 도장찍기 감지</h3>
              <div className="divide-y divide-white/[0.08]">
                {gamingList.map((p) => (
                  <div key={p.id} onClick={() => setSelected(p)} className="py-3.5 cursor-pointer hover:opacity-85">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-white">{p.name}</span>
                      <span className="text-[12px] text-[#86868b]">{p.department}</span>
                    </div>
                    <div className="mt-1.5 flex justify-between font-mono text-[12.5px]">
                      <span className="text-[#ff9f0a]">미세 커밋 {p.tinyCommitRatioPct}%</span>
                      <span className="text-[#ff453a]">도장찍기 {p.rubberStampPct}%</span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="text-[12px] text-[#86868b]">전사 기준: 미세 커밋 9% · 도장찍기 6%</div>
            </div>

            <div className="rounded-[28px] bg-[#161617] border border-white/[0.08] p-6 space-y-4">
              <h3 className="text-[17px] font-bold text-white">야간 · 주말 번아웃 경보</h3>
              <div className="divide-y divide-white/[0.08]">
                {burnoutList.map((p) => (
                  <div key={p.id} onClick={() => setSelected(p)} className="py-3.5 cursor-pointer hover:opacity-85">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-white">{p.name}</span>
                      <span className="font-mono font-bold text-[#ff453a]">야간·주말 {p.afterHoursPct}%</span>
                    </div>
                    <div className="mt-1 font-mono text-[12px] text-[#86868b]">
                      {p.primaryService} · 30일 배포 {p.prodDeploys30d}회
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Apple Engineer Detail Sheet Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 text-[#1d1d1f]">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs" onClick={() => setSelected(null)} />
          <div className="animate-sheet relative z-10 w-full max-w-[520px] rounded-[28px] bg-white p-7 sm:p-8 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="font-mono text-[13px] text-[#6e6e73]">
                  {selected.department} · {selected.handle}
                </div>
                <h3 className="mt-1 text-[24px] font-bold tracking-[-0.025em] text-[#1d1d1f]">
                  {selected.name}
                </h3>
                <div className="mt-0.5 text-[13.5px] font-semibold" style={{ color: QUAD_STYLE[selected.quadrant].color }}>
                  {QUAD_STYLE[selected.quadrant].label} · {selected.statusNote}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="flex size-9 items-center justify-center rounded-full bg-[#f5f5f7] text-[#1d1d1f] hover:bg-[#e8e8ed] cursor-pointer"
                aria-label="닫기"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-[#f5f5f7] p-4">
                <div className="text-[12.5px] text-[#6e6e73]">프로덕션 임팩트</div>
                <div className="mt-1 font-mono text-[28px] font-bold text-[#1d1d1f]">
                  {selected.productionImpactScore}점
                </div>
                <div className="text-[12px] text-[#6e6e73]">배포 {selected.prodDeploys30d}회 · 머지 {selected.mergedMRs30d}건</div>
              </div>
              <div className="rounded-2xl bg-[#f5f5f7] p-4">
                <div className="text-[12.5px] text-[#6e6e73]">코드 생존율</div>
                <div className="mt-1 font-mono text-[28px] font-bold text-[#28a745]">
                  {selected.codeSurvivalPct}%
                </div>
                <div className="text-[12px] text-[#6e6e73]">리뷰 {selected.reviewsGiven30d}건 · 응답 {selected.avgReviewResponseHr}h</div>
              </div>
            </div>

            <div className="mt-5 divide-y divide-black/[0.08] text-[14px]">
              <div className="py-2.5 flex justify-between">
                <span className="text-[#6e6e73]">미세 커밋 (&lt;5줄) 비중</span>
                <span className="font-mono font-semibold">{selected.tinyCommitRatioPct}%</span>
              </div>
              <div className="py-2.5 flex justify-between">
                <span className="text-[#6e6e73]">도장찍기 (1분 내 승인) 비중</span>
                <span className="font-mono font-semibold">{selected.rubberStampPct}%</span>
              </div>
              <div className="py-2.5 flex justify-between">
                <span className="text-[#6e6e73]">야간 · 주말 활동 비중</span>
                <span className="font-mono font-semibold">{selected.afterHoursPct}%</span>
              </div>
              <div className="py-2.5 flex justify-between">
                <span className="text-[#6e6e73]">최근 30일 순 코드 증감</span>
                <span className="font-mono font-semibold">
                  {selected.netLinesDelta > 0 ? `+${selected.netLinesDelta}` : selected.netLinesDelta}줄
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
