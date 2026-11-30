import React, { useState } from "react"
import { CLUSTER_META } from "../data/gitlabData"
import { useAppleDash } from "../store/AppleDashContext"

type GovTab = "access" | "security" | "storage"

export function GovernanceSection() {
  const {
    accessRequests,
    decideAccess,
    vulns,
    resolveVuln,
    audit,
    cleanup,
    runCleanup,
    upgradeChecks,
    toggleUpgradeCheck,
  } = useAppleDash()

  const [tab, setTab] = useState<GovTab>("storage")

  const reclaimedGb = cleanup.filter((c) => c.cleaned).reduce((a, c) => a + c.sizeGb, 0)
  const usedGb = Math.round(2503 - reclaimedGb)
  const quotaGb = CLUSTER_META.storageQuotaGb
  const doneUpgrade = upgradeChecks.filter((u) => u.done).length

  return (
    <section id="governance" className="bg-white py-20 sm:py-28">
      <div className="mx-auto max-w-[1024px] px-5 space-y-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <h2 className="apple-headline text-[36px] sm:text-[48px] text-[#1d1d1f]">
              보안과 스토리지.
              <span className="block text-[#6e6e73]">설계부터 단단하게.</span>
            </h2>
          </div>

          <div className="inline-flex self-start md:self-auto flex-wrap rounded-full bg-[#f5f5f7] p-1">
            {(
              [
                ["storage", "스토리지 · 업그레이드"],
                ["access", `권한 결재 (${accessRequests.filter((r) => r.status === "pending").length})`],
                ["security", "보안 · 감사 로그"],
              ] as [GovTab, string][]
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => setTab(k)}
                className={`rounded-full px-4 py-1.5 text-[13px] font-medium whitespace-nowrap transition-all cursor-pointer ${
                  tab === k ? "bg-[#1d1d1f] text-white" : "text-[#6e6e73] hover:text-[#1d1d1f]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Tab 1: macOS System Settings Style Storage + Upgrade Checklist */}
        {tab === "storage" && (
          <div className="space-y-6">
            <div className="rounded-[28px] bg-[#f5f5f7] p-7 sm:p-9 space-y-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <h3 className="text-[20px] font-bold text-[#1d1d1f]">GitLab 스토리지 볼륨</h3>
                  <p className="text-[13.5px] text-[#6e6e73]">
                    만료 객체를 정리하면 여유 공간이 즉시 반영됩니다
                  </p>
                </div>
                <span className="font-mono text-[15px] font-bold text-[#1d1d1f] tabular-nums">
                  {usedGb.toLocaleString("ko-KR")} GB / {quotaGb.toLocaleString("ko-KR")} GB
                </span>
              </div>

              {/* macOS System Settings Signature Multi-Color Volume Bar */}
              <div className="flex h-5 w-full overflow-hidden rounded-full bg-[#e5e5ea] gap-[2px]">
                <div style={{ width: `${(920 / quotaGb) * 100}%` }} className="bg-[#0071e3]" title="컨테이너 레지스트리" />
                <div style={{ width: `${(684 / quotaGb) * 100}%` }} className="bg-[#34c759]" title="Git 저장소" />
                <div style={{ width: `${((615 - reclaimedGb) / quotaGb) * 100}%` }} className="bg-[#ff9500] transition-all duration-500" title="CI 아티팩트" />
                <div style={{ width: `${(266 / quotaGb) * 100}%` }} className="bg-[#af52de]" title="패키지 · LFS" />
              </div>

              <div className="flex flex-wrap gap-5 text-[12.5px] text-[#6e6e73]">
                <span><span className="inline-block size-2.5 rounded-full bg-[#0071e3] mr-1.5" />레지스트리 920 GB</span>
                <span><span className="inline-block size-2.5 rounded-full bg-[#34c759] mr-1.5" />Git 저장소 684 GB</span>
                <span><span className="inline-block size-2.5 rounded-full bg-[#ff9500] mr-1.5" />CI 아티팩트 {Math.round(615 - reclaimedGb)} GB</span>
                <span><span className="inline-block size-2.5 rounded-full bg-[#af52de] mr-1.5" />패키지 · LFS 266 GB</span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-6 rounded-[28px] bg-[#f5f5f7] p-7">
                <h3 className="text-[18px] font-bold text-[#1d1d1f] mb-4">만료 스토리지 원클릭 정리</h3>
                <div className="divide-y divide-black/[0.08]">
                  {cleanup.map((c) => (
                    <div key={c.id} className="py-3.5 flex items-center justify-between gap-3">
                      <div>
                        <div className="font-mono text-[13.5px] font-semibold text-[#1d1d1f]">{c.projectPath}</div>
                        <div className="text-[12.5px] text-[#6e6e73]">{c.category} · {c.ageDays}일 경과</div>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <span className="font-mono text-[13.5px] font-bold text-[#1d1d1f]">{c.sizeGb} GB</span>
                        {c.cleaned ? (
                          <span className="text-[12.5px] font-semibold text-[#28a745]">정리됨</span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => runCleanup(c.id)}
                            className="rounded-full bg-[#0071e3] hover:bg-[#0077ed] px-3.5 py-1 text-[12.5px] font-medium text-white cursor-pointer"
                          >
                            정리
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-6 rounded-[28px] bg-[#f5f5f7] p-7">
                <div className="flex items-baseline justify-between mb-4">
                  <h3 className="text-[18px] font-bold text-[#1d1d1f]">v18.5.2 업그레이드 체크리스트</h3>
                  <span className="font-mono text-[13px] font-semibold text-[#0071e3]">
                    {doneUpgrade}/{upgradeChecks.length}
                  </span>
                </div>
                <div className="space-y-3">
                  {upgradeChecks.map((u) => (
                    <label
                      key={u.id}
                      className="flex items-start gap-3 rounded-2xl bg-white p-4 cursor-pointer border border-black/[0.04]"
                    >
                      <input
                        type="checkbox"
                        checked={u.done}
                        onChange={() => toggleUpgradeCheck(u.id)}
                        className="mt-1 size-4 accent-[#0071e3] cursor-pointer"
                      />
                      <div>
                        <div className="font-mono text-[12px] text-[#0071e3] font-semibold">v{u.version}</div>
                        <div className={`text-[13.5px] ${u.done ? "line-through text-[#86868b]" : "text-[#1d1d1f] font-medium"}`}>
                          {u.label}
                        </div>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: 2-Person Access Approvals */}
        {tab === "access" && (
          <div className="rounded-[28px] bg-[#f5f5f7] p-7 sm:p-9 divide-y divide-black/[0.08]">
            {accessRequests.map((req) => (
              <div key={req.id} className="py-5 first:pt-0 last:pb-0 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-[13px]">
                    <span className="font-mono font-bold text-[#0071e3]">{req.id}</span>
                    <span className="font-semibold text-[#1d1d1f]">{req.requester} ({req.department})</span>
                    <span className="font-mono text-[#6e6e73]">→ {req.targetGroup} [{req.requestedRole}]</span>
                    {req.requiresTwoPerson && (
                      <span className="text-[12px] font-medium text-[#6e6e73]">· 2인 승인 ({req.approvalsCount}/2)</span>
                    )}
                  </div>
                  <p className="mt-1 text-[14px] text-[#6e6e73]">{req.reason}</p>
                </div>

                {req.status === "pending" ? (
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => decideAccess(req.id, "approve")}
                      className="rounded-full bg-[#0071e3] hover:bg-[#0077ed] px-4 py-1.5 text-[13px] font-medium text-white cursor-pointer"
                    >
                      승인
                    </button>
                    <button
                      type="button"
                      onClick={() => decideAccess(req.id, "reject")}
                      className="rounded-full bg-white hover:bg-[#e8e8ed] px-4 py-1.5 text-[13px] font-medium text-[#1d1d1f] cursor-pointer"
                    >
                      반려
                    </button>
                  </div>
                ) : (
                  <span className={`text-[13px] font-semibold ${req.status === "approved" ? "text-[#28a745]" : "text-[#ff3b30]"}`}>
                    {req.status === "approved" ? "승인 완료" : "반려됨"}
                  </span>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Tab 3: Security Vulnerabilities & Live Audit Log */}
        {tab === "security" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 rounded-[28px] bg-[#f5f5f7] p-7">
              <h3 className="text-[18px] font-bold text-[#1d1d1f] mb-4">스캐너 탐지 취약점</h3>
              <div className="divide-y divide-black/[0.08]">
                {vulns.map((v) => (
                  <div key={v.id} className="py-4 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 font-mono text-[12.5px]">
                        <span className={v.severity === "critical" ? "font-bold text-[#ff3b30]" : "font-semibold text-[#ff9500]"}>
                          {v.severity.toUpperCase()}
                        </span>
                        <span className="font-semibold text-[#1d1d1f]">{v.cve}</span>
                        <span className="text-[#6e6e73]">{v.projectPath}</span>
                      </div>
                      <div className="mt-1 text-[14px] font-medium text-[#1d1d1f]">{v.title}</div>
                    </div>
                    {v.status === "resolved" ? (
                      <span className="text-[12.5px] font-semibold text-[#28a745] shrink-0">해결됨</span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => resolveVuln(v.id)}
                        className="rounded-full bg-[#1d1d1f] hover:bg-[#333336] px-3.5 py-1.5 text-[12.5px] font-medium text-white shrink-0 cursor-pointer"
                      >
                        해결 처리
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 rounded-[28px] bg-[#f5f5f7] p-7">
              <h3 className="text-[18px] font-bold text-[#1d1d1f] mb-4">실시간 감사 로그</h3>
              <div className="divide-y divide-black/[0.08] text-[13.5px]">
                {audit.slice(0, 6).map((a) => (
                  <div key={a.id} className="py-3">
                    <div className="flex justify-between">
                      <span className="font-semibold text-[#1d1d1f]">{a.action}</span>
                      <span className="font-mono text-[12px] text-[#86868b]">{a.time}</span>
                    </div>
                    <div className="mt-0.5 font-mono text-[12px] text-[#6e6e73]">
                      {a.actor} · {a.target}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
