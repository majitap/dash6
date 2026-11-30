import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react"
import {
  INITIAL_ACCESS_REQUESTS,
  INITIAL_AUDIT,
  INITIAL_CLEANUP,
  INITIAL_INCIDENTS,
  INITIAL_NODES,
  INITIAL_PIPELINES,
  INITIAL_RUNNERS,
  INITIAL_UPGRADE_CHECKS,
  INITIAL_VULNS,
  type AccessRequest,
  type AuditEntry,
  type CleanupCandidate,
  type ClusterNode,
  type IncidentItem,
  type IncidentStatus,
  type PipelineRun,
  type RunnerNode,
  type RunnerStatus,
  type VulnerabilityItem,
} from "../data/gitlabData"

interface ToastItem {
  id: string
  message: string
}

interface AppleDashContextValue {
  liveMode: boolean
  toggleLiveMode: () => void
  cpuPct: number
  memPct: number
  iopsPct: number
  pgPoolPct: number
  networkMbps: number
  nodes: ClusterNode[]
  runners: RunnerNode[]
  pipelines: PipelineRun[]
  incidents: IncidentItem[]
  accessRequests: AccessRequest[]
  vulns: VulnerabilityItem[]
  cleanup: CleanupCandidate[]
  audit: AuditEntry[]
  upgradeChecks: typeof INITIAL_UPGRADE_CHECKS
  toasts: ToastItem[]

  triggerPipeline: (projectPath?: string) => void
  retryPipeline: (id: number) => void
  toggleRunnerStatus: (id: string, next: RunnerStatus) => void
  restartRunner: (id: string) => void
  updateIncident: (id: string, status: IncidentStatus) => void
  decideAccess: (id: string, decision: "approve" | "reject") => void
  resolveVuln: (id: string) => void
  runCleanup: (id: string) => void
  toggleUpgradeCheck: (id: string) => void
  notify: (message: string) => void
}

const Ctx = createContext<AppleDashContextValue | null>(null)

function nowHHMM() {
  const d = new Date()
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`
}

export function AppleDashProvider({ children }: { children: React.ReactNode }) {
  const [liveMode, setLiveMode] = useState(true)
  const [cpuPct, setCpuPct] = useState(64)
  const [memPct, setMemPct] = useState(71)
  const [iopsPct, setIopsPct] = useState(84)
  const [pgPoolPct, setPgPoolPct] = useState(58)
  const [networkMbps, setNetworkMbps] = useState(1420)

  const [nodes, setNodes] = useState<ClusterNode[]>(INITIAL_NODES)
  const [runners, setRunners] = useState<RunnerNode[]>(INITIAL_RUNNERS)
  const [pipelines, setPipelines] = useState<PipelineRun[]>(INITIAL_PIPELINES)
  const [incidents, setIncidents] = useState<IncidentItem[]>(INITIAL_INCIDENTS)
  const [accessRequests, setAccessRequests] = useState<AccessRequest[]>(INITIAL_ACCESS_REQUESTS)
  const [vulns, setVulns] = useState<VulnerabilityItem[]>(INITIAL_VULNS)
  const [cleanup, setCleanup] = useState<CleanupCandidate[]>(INITIAL_CLEANUP)
  const [audit, setAudit] = useState<AuditEntry[]>(INITIAL_AUDIT)
  const [upgradeChecks, setUpgradeChecks] = useState(INITIAL_UPGRADE_CHECKS)
  const [toasts, setToasts] = useState<ToastItem[]>([])

  const notify = useCallback((message: string) => {
    const id = `t-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`
    setToasts((prev) => [...prev.slice(-2), { id, message }])
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 3200)
  }, [])

  const logAudit = useCallback((action: string, target: string) => {
    setAudit((prev) => [
      { id: `A-${Date.now()}`, time: nowHHMM(), actor: "운영자", action, target, result: "성공" },
      ...prev,
    ])
  }, [])

  // Gentle live telemetry heartbeat
  useEffect(() => {
    if (!liveMode) return
    const timer = window.setInterval(() => {
      setCpuPct((v) => Math.min(89, Math.max(42, v + Math.round((Math.random() - 0.5) * 4))))
      setMemPct((v) => Math.min(88, Math.max(52, v + Math.round((Math.random() - 0.5) * 3))))
      setNetworkMbps((v) => Math.max(920, v + Math.round((Math.random() - 0.5) * 120)))
      setNodes((prev) =>
        prev.map((n) => ({
          ...n,
          cpuPct: Math.min(94, Math.max(24, n.cpuPct + Math.round((Math.random() - 0.5) * 3))),
        }))
      )
    }, 4000)
    return () => window.clearInterval(timer)
  }, [liveMode])

  const toggleLiveMode = useCallback(() => {
    setLiveMode((prev) => {
      notify(prev ? "실시간 텔레메트리 일시정지" : "실시간 텔레메트리 재개")
      return !prev
    })
  }, [notify])

  const triggerPipeline = useCallback(
    (projectPath = "platform/gateway-api") => {
      const nextId = Math.max(...pipelines.map((p) => p.id)) + 1
      const item: PipelineRun = {
        id: nextId,
        ref: "main",
        sha: Math.random().toString(16).slice(2, 9),
        projectPath,
        title: "manual: GitLab Control Pro 수동 검증 파이프라인 실행",
        author: "운영자",
        authorDept: "플랫폼팀",
        status: "running",
        durationSec: 16,
        startedMinutesAgo: 0,
        runnerTag: "k8s-prod-apne2",
        stages: [
          { name: "build", label: "빌드", status: "running", durationSec: 16, jobs: [{ name: "build:app", status: "running", durationSec: 16 }] },
          { name: "test", label: "테스트", status: "pending", durationSec: 0, jobs: [{ name: "test:suite", status: "pending", durationSec: 0 }] },
          { name: "security", label: "보안 스캔", status: "pending", durationSec: 0, jobs: [{ name: "trivy", status: "pending", durationSec: 0 }] },
          { name: "deploy", label: "배포", status: "pending", durationSec: 0, jobs: [{ name: "helm:sync", status: "pending", durationSec: 0 }] },
        ],
        logSnippet: [`[${nowHHMM()}] Triggered pipeline #${nextId} on k8s-prod-apne2`],
      }
      setPipelines((prev) => [item, ...prev])
      logAudit("수동 파이프라인 실행", `#${nextId} (${projectPath})`)
      notify(`파이프라인 #${nextId} 실행을 시작했습니다.`)
    },
    [pipelines, logAudit, notify]
  )

  const retryPipeline = useCallback(
    (id: number) => {
      const target = pipelines.find((p) => p.id === id)
      if (!target) return
      setPipelines((prev) =>
        prev.map((p) =>
          p.id === id
            ? {
                ...p,
                status: "running",
                stages: p.stages.map((s) =>
                  s.status === "failed" || s.status === "skipped"
                    ? { ...s, status: s.status === "failed" ? "running" : "pending" }
                    : s
                ),
                logSnippet: [...p.logSnippet, `[${nowHHMM()}] Retrying failed job...`],
              }
            : p
        )
      )
      notify(`파이프라인 #${id} 재실행 중...`)
      logAudit("실패 파이프라인 재실행", `#${id} (${target.projectPath})`)

      window.setTimeout(() => {
        setPipelines((prev) =>
          prev.map((p) =>
            p.id === id
              ? {
                  ...p,
                  status: "success",
                  stages: p.stages.map((s) => ({
                    ...s,
                    status: "success",
                    durationSec: s.durationSec || 48,
                    jobs: s.jobs.map((j) => ({ ...j, status: "success", durationSec: j.durationSec || 42 })),
                  })),
                  logSnippet: [...p.logSnippet, `[${nowHHMM()}] All stages succeeded.`],
                }
              : p
          )
        )
        notify(`파이프라인 #${id} 배포까지 성공 완료되었습니다.`)
      }, 2200)
    },
    [pipelines, logAudit, notify]
  )

  const toggleRunnerStatus = useCallback(
    (id: string, next: RunnerStatus) => {
      const target = runners.find((r) => r.id === id)
      if (!target) return
      setRunners((prev) =>
        prev.map((r) =>
          r.id === id
            ? {
                ...r,
                status: next,
                activeJobs: next === "online" ? Math.max(4, Math.round(r.maxJobs * 0.5)) : 0,
                cpuPct: next === "online" ? 54 : 6,
              }
            : r
        )
      )
      logAudit(`러너 ${next === "online" ? "가동 재개" : "일시중지"}`, target.name)
      notify(`${target.name} ${next === "online" ? "가동을 재개했습니다." : "일시중지했습니다."}`)
    },
    [runners, logAudit, notify]
  )

  const restartRunner = useCallback(
    (id: string) => {
      const target = runners.find((r) => r.id === id)
      if (!target) return
      setRunners((prev) =>
        prev.map((r) =>
          r.id === id ? { ...r, status: "online", cpuPct: 42, memPct: 45, activeJobs: Math.min(r.maxJobs, 6) } : r
        )
      )
      logAudit("러너 재시작", target.name)
      notify(`${target.name} 재시작 및 헬스체크 통과`)
    },
    [runners, logAudit, notify]
  )

  const updateIncident = useCallback(
    (id: string, status: IncidentStatus) => {
      const label = status === "resolved" ? "복구 완료" : status === "mitigated" ? "완화됨" : "조사 중"
      setIncidents((prev) =>
        prev.map((inc) =>
          inc.id === id
            ? {
                ...inc,
                status,
                timeline: [...inc.timeline, { time: nowHHMM(), actor: "운영자", message: `상태를 '${label}'로 전환` }],
              }
            : inc
        )
      )
      if (id === "INC-2026-114" && (status === "mitigated" || status === "resolved")) {
        setIopsPct(status === "resolved" ? 46 : 64)
        setNodes((prev) =>
          prev.map((n) =>
            n.name === "gitaly-02"
              ? {
                  ...n,
                  status: status === "resolved" ? "healthy" : "degraded",
                  cpuPct: status === "resolved" ? 52 : 70,
                  memPct: status === "resolved" ? 61 : 74,
                }
              : n
          )
        )
      }
      logAudit(`인시던트 ${label}`, id)
      notify(`${id} 상태가 '${label}'로 변경되었습니다.`)
    },
    [logAudit, notify]
  )

  const decideAccess = useCallback(
    (id: string, decision: "approve" | "reject") => {
      const target = accessRequests.find((r) => r.id === id)
      if (!target) return
      setAccessRequests((prev) =>
        prev.map((r) => {
          if (r.id !== id) return r
          if (decision === "reject") return { ...r, status: "rejected" }
          const next = r.approvalsCount + 1
          return { ...r, approvalsCount: next, status: !r.requiresTwoPerson || next >= 2 ? "approved" : "pending" }
        })
      )
      logAudit(`권한 요청 ${decision === "approve" ? "승인" : "반려"}`, `${id} · ${target.requester}`)
      notify(`${id} (${target.requester}) ${decision === "approve" ? "승인" : "반려"} 처리됨`)
    },
    [accessRequests, logAudit, notify]
  )

  const resolveVuln = useCallback(
    (id: string) => {
      const target = vulns.find((v) => v.id === id)
      if (!target) return
      setVulns((prev) => prev.map((v) => (v.id === id ? { ...v, status: "resolved" } : v)))
      logAudit("취약점 조치 완료", `${target.cve} · ${target.projectPath}`)
      notify(`${target.cve} 취약점이 해결 처리되었습니다.`)
    },
    [vulns, logAudit, notify]
  )

  const runCleanup = useCallback(
    (id: string) => {
      const target = cleanup.find((c) => c.id === id)
      if (!target || target.cleaned) return
      setCleanup((prev) => prev.map((c) => (c.id === id ? { ...c, cleaned: true } : c)))
      logAudit("만료 스토리지 정리", `${target.projectPath} (${target.sizeGb} GB)`)
      notify(`${target.projectPath}에서 ${target.sizeGb} GB를 회수했습니다.`)
    },
    [cleanup, logAudit, notify]
  )

  const toggleUpgradeCheck = useCallback((id: string) => {
    setUpgradeChecks((prev) => prev.map((u) => (u.id === id ? { ...u, done: !u.done } : u)))
  }, [])

  const value = useMemo<AppleDashContextValue>(
    () => ({
      liveMode,
      toggleLiveMode,
      cpuPct,
      memPct,
      iopsPct,
      pgPoolPct,
      networkMbps,
      nodes,
      runners,
      pipelines,
      incidents,
      accessRequests,
      vulns,
      cleanup,
      audit,
      upgradeChecks,
      toasts,
      triggerPipeline,
      retryPipeline,
      toggleRunnerStatus,
      restartRunner,
      updateIncident,
      decideAccess,
      resolveVuln,
      runCleanup,
      toggleUpgradeCheck,
      notify,
    }),
    [
      liveMode,
      toggleLiveMode,
      cpuPct,
      memPct,
      iopsPct,
      pgPoolPct,
      networkMbps,
      nodes,
      runners,
      pipelines,
      incidents,
      accessRequests,
      vulns,
      cleanup,
      audit,
      upgradeChecks,
      toasts,
      triggerPipeline,
      retryPipeline,
      toggleRunnerStatus,
      restartRunner,
      updateIncident,
      decideAccess,
      resolveVuln,
      runCleanup,
      toggleUpgradeCheck,
      notify,
    ]
  )

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useAppleDash() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error("useAppleDash must be used within AppleDashProvider")
  return ctx
}
