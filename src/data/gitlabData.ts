export type PipelineStatus = "success" | "failed" | "running" | "canceled"
export type StageStatus = "success" | "failed" | "running" | "skipped" | "pending"
export type RunnerStatus = "online" | "paused" | "offline"
export type IncidentStatus = "investigating" | "mitigated" | "resolved"
export type QuadrantType = "ace" | "hero" | "solo" | "quiet"

export interface PipelineStage {
  name: string
  label: string
  status: StageStatus
  durationSec: number
  jobs: { name: string; status: StageStatus; durationSec: number }[]
}

export interface PipelineRun {
  id: number
  ref: string
  sha: string
  projectPath: string
  title: string
  author: string
  authorDept: string
  status: PipelineStatus
  durationSec: number
  startedMinutesAgo: number
  runnerTag: string
  stages: PipelineStage[]
  logSnippet: string[]
}

export interface RunnerNode {
  id: string
  name: string
  region: string
  executor: "Kubernetes" | "Docker Machine" | "macOS M3" | "Shell"
  status: RunnerStatus
  version: string
  activeJobs: number
  maxJobs: number
  cpuPct: number
  memPct: number
  avgQueueSec: number
}

export interface ClusterNode {
  name: string
  role: string
  status: "healthy" | "degraded" | "critical"
  cpuPct: number
  memPct: number
  diskPct: number
}

export interface IncidentItem {
  id: string
  title: string
  severity: "S1" | "S2" | "S3"
  status: IncidentStatus
  service: string
  owner: string
  startedAt: string
  durationMin: number
  impact: string
  timeline: { time: string; actor: string; message: string }[]
}

export interface ServiceUptime {
  name: string
  tier: string
  uptimePct: number
  latencyMs: number
  days90: Array<"ok" | "degraded" | "outage">
}

export interface EngineerImpact {
  id: number
  name: string
  handle: string
  department: string
  role: string
  quadrant: QuadrantType
  productionImpactScore: number
  reviewCollabScore: number
  prodDeploys30d: number
  mergedMRs30d: number
  reviewsGiven30d: number
  avgReviewResponseHr: number
  codeSurvivalPct: number
  tinyCommitRatioPct: number
  rubberStampPct: number
  afterHoursPct: number
  netLinesDelta: number
  statusNote: string
  primaryService: string
}

export interface TeamMetric {
  team: string
  members: number
  prodImpactScore: number
  weeklyDeploys: number
  changeFailurePct: number
  codeSurvivalPct: number
  mix: { feat: number; fix: number; refactor: number; infra: number }
}

export interface AccessRequest {
  id: string
  requester: string
  department: string
  targetGroup: string
  requestedRole: string
  reason: string
  requiresTwoPerson: boolean
  approvalsCount: number
  status: "pending" | "approved" | "rejected"
}

export interface VulnerabilityItem {
  id: string
  cve: string
  title: string
  severity: "critical" | "high" | "medium"
  scanner: string
  projectPath: string
  status: "open" | "resolved"
}

export interface CleanupCandidate {
  id: string
  projectPath: string
  category: string
  sizeGb: number
  ageDays: number
  cleaned: boolean
}

export interface AuditEntry {
  id: string
  time: string
  actor: string
  action: string
  target: string
  result: "성공" | "차단"
}

function mulberry32(seed: number) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export const CLUSTER_META = {
  instanceName: "gitlab.corp.internal",
  edition: "GitLab Enterprise Edition",
  version: "17.8.7",
  targetVersion: "18.5.2",
  postgres: "16.4",
  gitalyNodes: 3,
  storageQuotaGb: 4096,
}

export const DAILY_PIPELINES = (() => {
  const rand = mulberry32(20261130)
  const arr = []
  const baseDate = new Date("2026-11-30T00:00:00Z")
  for (let i = 89; i >= 0; i--) {
    const d = new Date(baseDate)
    d.setUTCDate(baseDate.getUTCDate() - i)
    const dow = d.getUTCDay()
    const isWeekend = dow === 0 || dow === 6
    const volume = isWeekend ? Math.round(52 + rand() * 36) : Math.round(220 + rand() * 88)
    const failed = Math.max(1, Math.round(volume * (0.032 + rand() * 0.04)))
    const success = volume - failed
    const mm = String(d.getUTCMonth() + 1).padStart(2, "0")
    const dd = String(d.getUTCDate()).padStart(2, "0")
    arr.push({
      date: `${d.getUTCFullYear()}-${mm}-${dd}`,
      label: `${mm}/${dd}`,
      success,
      failed,
      p50Min: Number((4.6 + rand() * 1.9).toFixed(1)),
    })
  }
  return arr
})()

export const INITIAL_NODES: ClusterNode[] = [
  { name: "gitlab-web-01..03", role: "Web · API · Sidekiq", status: "healthy", cpuPct: 52, memPct: 64, diskPct: 41 },
  { name: "gitaly-01 / 03", role: "Git RPC Storage (Primary)", status: "healthy", cpuPct: 61, memPct: 68, diskPct: 62 },
  { name: "gitaly-02", role: "Git RPC Storage (S1 영향)", status: "critical", cpuPct: 88, memPct: 86, diskPct: 74 },
  { name: "pg-patroni-primary", role: "PostgreSQL 16.4 HA", status: "healthy", cpuPct: 46, memPct: 72, diskPct: 58 },
  { name: "redis-sentinel", role: "Cache & Job Queue", status: "healthy", cpuPct: 33, memPct: 49, diskPct: 28 },
  { name: "registry-meta-01..02", role: "Container Registry", status: "degraded", cpuPct: 67, memPct: 78, diskPct: 66 },
]

export const INITIAL_RUNNERS: RunnerNode[] = [
  { id: "r1", name: "k8s-prod-apne2-01", region: "ap-northeast-2a", executor: "Kubernetes", status: "online", version: "17.8.2", activeJobs: 18, maxJobs: 24, cpuPct: 72, memPct: 65, avgQueueSec: 4.1 },
  { id: "r2", name: "k8s-prod-apne2-02", region: "ap-northeast-2b", executor: "Kubernetes", status: "online", version: "17.8.2", activeJobs: 15, maxJobs: 24, cpuPct: 61, memPct: 58, avgQueueSec: 3.8 },
  { id: "r3", name: "k8s-web-spot-01", region: "ap-northeast-2c", executor: "Kubernetes", status: "online", version: "17.8.2", activeJobs: 12, maxJobs: 20, cpuPct: 56, memPct: 51, avgQueueSec: 5.0 },
  { id: "r4", name: "docker-gpu-ml-01", region: "ap-northeast-2a", executor: "Docker Machine", status: "online", version: "17.8.2", activeJobs: 7, maxJobs: 8, cpuPct: 84, memPct: 81, avgQueueSec: 12.4 },
  { id: "r5", name: "macos-m3-ultra-01", region: "idc-seoul-rack4", executor: "macOS M3", status: "online", version: "17.8.2", activeJobs: 4, maxJobs: 6, cpuPct: 68, memPct: 62, avgQueueSec: 15.2 },
  { id: "r6", name: "docker-autoscale-02", region: "ap-northeast-2b", executor: "Docker Machine", status: "online", version: "17.6.1", activeJobs: 9, maxJobs: 16, cpuPct: 52, memPct: 48, avgQueueSec: 6.2 },
  { id: "r7", name: "shell-infra-ops-01", region: "ap-northeast-2a", executor: "Shell", status: "paused", version: "17.5.3", activeJobs: 0, maxJobs: 4, cpuPct: 8, memPct: 22, avgQueueSec: 2.1 },
  { id: "r8", name: "docker-legacy-03", region: "idc-pangyo-02", executor: "Docker Machine", status: "offline", version: "17.4.0", activeJobs: 0, maxJobs: 10, cpuPct: 0, memPct: 0, avgQueueSec: 0 },
]

export const INITIAL_PIPELINES: PipelineRun[] = [
  {
    id: 48921, ref: "main", sha: "8f3c91a", projectPath: "backend/payment-service",
    title: "feat: 토스페이먼츠 멱등성 키 검증 및 재시도 백오프 적용", author: "김도현", authorDept: "결제플랫폼팀",
    status: "failed", durationSec: 492, startedMinutesAgo: 7, runnerTag: "k8s-prod-apne2",
    stages: [
      { name: "build", label: "빌드", status: "success", durationSec: 118, jobs: [{ name: "gradle:assemble", status: "success", durationSec: 84 }, { name: "docker:build", status: "success", durationSec: 34 }] },
      { name: "test", label: "테스트", status: "failed", durationSec: 264, jobs: [{ name: "unit-test", status: "success", durationSec: 96 }, { name: "integration-pg", status: "failed", durationSec: 168 }] },
      { name: "security", label: "보안 스캔", status: "skipped", durationSec: 0, jobs: [{ name: "trivy-scan", status: "skipped", durationSec: 0 }] },
      { name: "deploy", label: "배포", status: "skipped", durationSec: 0, jobs: [{ name: "helm:prod", status: "skipped", durationSec: 0 }] },
    ],
    logSnippet: [
      "[22:47:12] Running with gitlab-runner 17.8.2 on k8s-prod-apne2-03",
      "[22:48:41] > Task :payment-core:integrationTest",
      "[22:49:48] IdempotencyRetrySpec > 동시 승인 요청 중복 차감 방지 FAILED",
      "[22:49:49]   TimeoutException: Redis lock wait exceeded 5000ms",
      "[22:49:51] ERROR: Job failed: exit code 1",
    ],
  },
  {
    id: 48920, ref: "main", sha: "c41b02e", projectPath: "frontend/web-console",
    title: "perf: 대시보드 번들 코드 스플리팅 및 차트 지연 로딩", author: "박서연", authorDept: "프론트엔드팀",
    status: "running", durationSec: 214, startedMinutesAgo: 4, runnerTag: "k8s-web-spot",
    stages: [
      { name: "build", label: "빌드", status: "success", durationSec: 78, jobs: [{ name: "vite:build", status: "success", durationSec: 64 }, { name: "typecheck", status: "success", durationSec: 14 }] },
      { name: "test", label: "테스트", status: "success", durationSec: 82, jobs: [{ name: "vitest", status: "success", durationSec: 36 }, { name: "playwright", status: "success", durationSec: 46 }] },
      { name: "security", label: "보안 스캔", status: "running", durationSec: 54, jobs: [{ name: "container-scan", status: "running", durationSec: 54 }] },
      { name: "deploy", label: "배포", status: "pending", durationSec: 0, jobs: [{ name: "cdn:deploy", status: "pending", durationSec: 0 }] },
    ],
    logSnippet: [
      "[22:50:02] Running with gitlab-runner 17.8.2 on k8s-web-spot-07",
      "[22:51:44] Playwright smoke suite: 24 passed (46.2s)",
      "[22:52:18] Scanning container image registry.corp.internal/web/console:c41b02e ...",
    ],
  },
  {
    id: 48919, ref: "main", sha: "2a9e5f1", projectPath: "platform/gateway-api",
    title: "fix: gRPC keepalive 타임아웃 조정 및 서킷브레이커 메트릭 추가", author: "이준호", authorDept: "플랫폼팀",
    status: "success", durationSec: 286, startedMinutesAgo: 18, runnerTag: "k8s-prod-apne2",
    stages: [
      { name: "build", label: "빌드", status: "success", durationSec: 62, jobs: [{ name: "go:build", status: "success", durationSec: 62 }] },
      { name: "test", label: "테스트", status: "success", durationSec: 94, jobs: [{ name: "go:test-race", status: "success", durationSec: 94 }] },
      { name: "security", label: "보안 스캔", status: "success", durationSec: 48, jobs: [{ name: "gosec-trivy", status: "success", durationSec: 48 }] },
      { name: "deploy", label: "배포", status: "success", durationSec: 82, jobs: [{ name: "argo:canary", status: "success", durationSec: 82 }] },
    ],
    logSnippet: [
      "[22:34:08] go test -race ./... — ok (94.1s)",
      "[22:36:54] ArgoCD canary rollout 100% healthy. Job succeeded.",
    ],
  },
  {
    id: 48918, ref: "release/v2.14", sha: "9d1044b", projectPath: "backend/order-service",
    title: "chore: 주문 취소 이벤트 Kafka 컨슈머 파티션 리밸런싱", author: "최민지", authorDept: "커머스백엔드팀",
    status: "success", durationSec: 412, startedMinutesAgo: 34, runnerTag: "k8s-prod-apne2",
    stages: [
      { name: "build", label: "빌드", status: "success", durationSec: 122, jobs: [{ name: "maven:package", status: "success", durationSec: 122 }] },
      { name: "test", label: "테스트", status: "success", durationSec: 156, jobs: [{ name: "junit-suite", status: "success", durationSec: 156 }] },
      { name: "security", label: "보안 스캔", status: "success", durationSec: 64, jobs: [{ name: "dep-check", status: "success", durationSec: 64 }] },
      { name: "deploy", label: "배포", status: "success", durationSec: 70, jobs: [{ name: "helm:staging", status: "success", durationSec: 70 }] },
    ],
    logSnippet: ["[22:20:04] Staging deployment verified. Job succeeded."],
  },
  {
    id: 48917, ref: "feat/vector-ranker", sha: "5e7b2a9", projectPath: "data/feature-store",
    title: "feat: 실시간 추천 피처 벡터 캐싱 파이프라인", author: "정우성", authorDept: "데이터엔지니어링팀",
    status: "failed", durationSec: 538, startedMinutesAgo: 52, runnerTag: "docker-gpu-ml",
    stages: [
      { name: "build", label: "빌드", status: "success", durationSec: 145, jobs: [{ name: "poetry:wheel", status: "success", durationSec: 145 }] },
      { name: "test", label: "테스트", status: "success", durationSec: 198, jobs: [{ name: "pytest", status: "success", durationSec: 198 }] },
      { name: "security", label: "보안 스캔", status: "failed", durationSec: 195, jobs: [{ name: "trivy-python", status: "failed", durationSec: 195 }] },
      { name: "deploy", label: "배포", status: "skipped", durationSec: 0, jobs: [{ name: "mlflow", status: "skipped", durationSec: 0 }] },
    ],
    logSnippet: [
      "[22:02:22] Trivy found 1 CRITICAL vulnerability in urllib3==2.0.4 (CVE-2026-4120)",
      "[22:02:23] Policy gate blocked pipeline progression.",
    ],
  },
  {
    id: 48916, ref: "main", sha: "f12d880", projectPath: "mobile/ios-app",
    title: "release: iOS 4.18.0 TestFlight 자동 배포 및 dSYM 업로드", author: "한지윤", authorDept: "모바일팀",
    status: "success", durationSec: 742, startedMinutesAgo: 78, runnerTag: "macos-m3-ultra",
    stages: [
      { name: "build", label: "빌드", status: "success", durationSec: 340, jobs: [{ name: "xcodebuild", status: "success", durationSec: 340 }] },
      { name: "test", label: "테스트", status: "success", durationSec: 215, jobs: [{ name: "xctest-ui", status: "success", durationSec: 215 }] },
      { name: "security", label: "보안 스캔", status: "success", durationSec: 65, jobs: [{ name: "mobsf", status: "success", durationSec: 65 }] },
      { name: "deploy", label: "배포", status: "success", durationSec: 122, jobs: [{ name: "testflight", status: "success", durationSec: 122 }] },
    ],
    logSnippet: ["[21:36:40] Uploaded build 4.18.0 (1422) to TestFlight."],
  },
]

export const INITIAL_INCIDENTS: IncidentItem[] = [
  {
    id: "INC-2026-114",
    title: "Gitaly-02 스토리지 노드 읽기 레이턴시 급증 (p99 > 1.8s)",
    severity: "S1",
    status: "investigating",
    service: "Gitaly Cluster",
    owner: "강태훈 (SRE 온콜)",
    startedAt: "2026-11-30 22:27 KST",
    durationMin: 27,
    impact: "backend 그룹 git clone / CI fetch 요청 약 18% 지연",
    timeline: [
      { time: "22:27", actor: "Prometheus", message: "Gitaly-02 p99 RPC latency 1,840ms 임계치 초과 경보" },
      { time: "22:31", actor: "강태훈", message: "온콜 인지 및 야간 git-repack cron 일시 중지" },
      { time: "22:42", actor: "이준호", message: "읽기 트래픽 40%를 Gitaly-01/03으로 우회 — 레이턴시 640ms로 안정화 추세" },
    ],
  },
  {
    id: "INC-2026-113",
    title: "Container Registry 만료 태그 온라인 GC 지연",
    severity: "S2",
    status: "mitigated",
    service: "Container Registry",
    owner: "김지원 (플랫폼 리드)",
    startedAt: "2026-11-29 19:10 KST",
    durationMin: 58,
    impact: "이미지 푸시 정상, 만료 태그 자동 정리 백로그 일시 증가",
    timeline: [
      { time: "19:10", actor: "Registry", message: "Online GC 백로그 12,000건 초과" },
      { time: "19:35", actor: "김지원", message: "PostgreSQL 레지스트리 커넥션 풀 64 → 128 증설 완료" },
    ],
  },
  {
    id: "INC-2026-112",
    title: "macOS M3 러너 Xcode 시뮬레이터 캐시 디스크 포화",
    severity: "S3",
    status: "resolved",
    service: "CI Runner Fleet",
    owner: "한지윤 (모바일팀)",
    startedAt: "2026-11-27 14:22 KST",
    durationMin: 31,
    impact: "ios-app UI 테스트 잡 3건 실패 후 복구",
    timeline: [
      { time: "14:53", actor: "한지윤", message: "DerivedData 148GB 정리 및 7일 TTL 정책 적용 완료" },
    ],
  },
]

const makeDays = (degraded: number[]) =>
  Array.from({ length: 90 }, (_, i) => (degraded.includes(i) ? "degraded" : "ok")) as Array<
    "ok" | "degraded" | "outage"
  >

export const SERVICE_UPTIME: ServiceUptime[] = [
  { name: "GitLab Web & API", tier: "Core", uptimePct: 99.98, latencyMs: 42, days90: makeDays([81]) },
  { name: "Gitaly Storage Cluster", tier: "Core", uptimePct: 99.91, latencyMs: 128, days90: makeDays([34, 89]) },
  { name: "CI/CD Runner Fleet", tier: "Compute", uptimePct: 99.95, latencyMs: 64, days90: makeDays([52, 86]) },
  { name: "Container Registry", tier: "Storage", uptimePct: 99.96, latencyMs: 55, days90: makeDays([88]) },
  { name: "GitLab Pages CDN", tier: "Edge", uptimePct: 100.0, latencyMs: 19, days90: makeDays([]) },
  { name: "Geo DR Mirror (Tokyo)", tier: "DR", uptimePct: 99.99, latencyMs: 38, days90: makeDays([17]) },
]

export const ENGINEER_PROFILES: EngineerImpact[] = [
  { id: 1, name: "박서연", handle: "@seoyeon.park", department: "프론트엔드팀", role: "Staff Engineer", quadrant: "ace", productionImpactScore: 94, reviewCollabScore: 91, prodDeploys30d: 28, mergedMRs30d: 34, reviewsGiven30d: 46, avgReviewResponseHr: 2.1, codeSurvivalPct: 96.4, tinyCommitRatioPct: 6, rubberStampPct: 4, afterHoursPct: 14, netLinesDelta: 1240, statusNote: "핵심 에이스 · 무롤백 28회", primaryService: "frontend/web-console" },
  { id: 2, name: "이준호", handle: "@junho.lee", department: "플랫폼팀", role: "Principal SRE", quadrant: "ace", productionImpactScore: 88, reviewCollabScore: 95, prodDeploys30d: 24, mergedMRs30d: 29, reviewsGiven30d: 58, avgReviewResponseHr: 1.8, codeSurvivalPct: 97.2, tinyCommitRatioPct: 5, rubberStampPct: 2, afterHoursPct: 22, netLinesDelta: -840, statusNote: "리뷰 소방수 1위 (응답 1.8h)", primaryService: "platform/gateway-api" },
  { id: 3, name: "김도현", handle: "@dohyun.kim", department: "결제플랫폼팀", role: "Senior Backend", quadrant: "ace", productionImpactScore: 91, reviewCollabScore: 76, prodDeploys30d: 22, mergedMRs30d: 31, reviewsGiven30d: 32, avgReviewResponseHr: 4.3, codeSurvivalPct: 93.8, tinyCommitRatioPct: 9, rubberStampPct: 7, afterHoursPct: 29, netLinesDelta: 2480, statusNote: "번아웃 주의 (야근 29%)", primaryService: "backend/payment-service" },
  { id: 4, name: "최민지", handle: "@minji.choi", department: "커머스백엔드팀", role: "Tech Lead", quadrant: "hero", productionImpactScore: 66, reviewCollabScore: 93, prodDeploys30d: 14, mergedMRs30d: 19, reviewsGiven30d: 52, avgReviewResponseHr: 2.9, codeSurvivalPct: 95.1, tinyCommitRatioPct: 7, rubberStampPct: 3, afterHoursPct: 12, netLinesDelta: -420, statusNote: "언성 히어로 · 아키텍처 리뷰", primaryService: "backend/order-service" },
  { id: 5, name: "강태훈", handle: "@taehoon.kang", department: "SRE팀", role: "Infra Architect", quadrant: "hero", productionImpactScore: 62, reviewCollabScore: 86, prodDeploys30d: 16, mergedMRs30d: 18, reviewsGiven30d: 44, avgReviewResponseHr: 2.4, codeSurvivalPct: 98.1, tinyCommitRatioPct: 4, rubberStampPct: 3, afterHoursPct: 31, netLinesDelta: -1120, statusNote: "심야 온콜 · 무중단 대응", primaryService: "platform/infra-terraform" },
  { id: 6, name: "한지윤", handle: "@jiyun.han", department: "모바일팀", role: "iOS Lead", quadrant: "ace", productionImpactScore: 81, reviewCollabScore: 78, prodDeploys30d: 14, mergedMRs30d: 24, reviewsGiven30d: 35, avgReviewResponseHr: 3.9, codeSurvivalPct: 94.5, tinyCommitRatioPct: 8, rubberStampPct: 5, afterHoursPct: 11, netLinesDelta: 890, statusNote: "모바일 릴리즈 리드", primaryService: "mobile/ios-app" },
  { id: 7, name: "송하은", handle: "@haeun.song", department: "프론트엔드팀", role: "Design Systems", quadrant: "ace", productionImpactScore: 74, reviewCollabScore: 72, prodDeploys30d: 18, mergedMRs30d: 22, reviewsGiven30d: 29, avgReviewResponseHr: 4.1, codeSurvivalPct: 95.8, tinyCommitRatioPct: 7, rubberStampPct: 4, afterHoursPct: 8, netLinesDelta: -2160, statusNote: "코드 청소부 (-2,160줄)", primaryService: "frontend/design-system" },
  { id: 8, name: "정우성", handle: "@woosung.jung", department: "데이터엔지니어링팀", role: "ML Engineer", quadrant: "solo", productionImpactScore: 84, reviewCollabScore: 38, prodDeploys30d: 19, mergedMRs30d: 26, reviewsGiven30d: 11, avgReviewResponseHr: 14.2, codeSurvivalPct: 86.5, tinyCommitRatioPct: 18, rubberStampPct: 12, afterHoursPct: 19, netLinesDelta: 4120, statusNote: "솔로 빌더 · 버스팩터 86%", primaryService: "data/feature-store" },
  { id: 9, name: "윤재혁", handle: "@jaehyuk.yoon", department: "검색플랫폼팀", role: "Rust Engineer", quadrant: "solo", productionImpactScore: 79, reviewCollabScore: 44, prodDeploys30d: 15, mergedMRs30d: 21, reviewsGiven30d: 14, avgReviewResponseHr: 11.6, codeSurvivalPct: 91.2, tinyCommitRatioPct: 11, rubberStampPct: 8, afterHoursPct: 16, netLinesDelta: 1590, statusNote: "단독 코어 집중 · 버스팩터 81%", primaryService: "backend/search-indexer" },
  { id: 10, name: "배성민", handle: "@sungmin.bae", department: "데이터엔지니어링팀", role: "Developer", quadrant: "quiet", productionImpactScore: 22, reviewCollabScore: 19, prodDeploys30d: 1, mergedMRs30d: 3, reviewsGiven30d: 2, avgReviewResponseHr: 26.4, codeSurvivalPct: 82.0, tinyCommitRatioPct: 42, rubberStampPct: 35, afterHoursPct: 2, netLinesDelta: 140, statusNote: "신규 온보딩 · 확인 필요", primaryService: "data/etl-pipelines" },
  { id: 11, name: "임현석", handle: "@hyunseok.lim", department: "커머스백엔드팀", role: "Developer", quadrant: "quiet", productionImpactScore: 14, reviewCollabScore: 16, prodDeploys30d: 0, mergedMRs30d: 1, reviewsGiven30d: 3, avgReviewResponseHr: 38.5, codeSurvivalPct: 79.0, tinyCommitRatioPct: 54, rubberStampPct: 62, afterHoursPct: 0, netLinesDelta: 48, statusNote: "14일 머지 0건 (인수인계)", primaryService: "backend/order-service" },
  { id: 12, name: "장민호", handle: "@minho.jang", department: "검색플랫폼팀", role: "Developer", quadrant: "quiet", productionImpactScore: 28, reviewCollabScore: 24, prodDeploys30d: 2, mergedMRs30d: 4, reviewsGiven30d: 5, avgReviewResponseHr: 29.0, codeSurvivalPct: 81.4, tinyCommitRatioPct: 48, rubberStampPct: 55, afterHoursPct: 3, netLinesDelta: 220, statusNote: "미세 커밋 · 도장찍기 높음", primaryService: "backend/search-indexer" },
]

export const TEAM_METRICS: TeamMetric[] = [
  { team: "플랫폼 · SRE팀", members: 11, prodImpactScore: 93, weeklyDeploys: 31, changeFailurePct: 2.1, codeSurvivalPct: 97.4, mix: { feat: 36, fix: 18, refactor: 16, infra: 30 } },
  { team: "프론트엔드팀", members: 12, prodImpactScore: 90, weeklyDeploys: 28, changeFailurePct: 3.4, codeSurvivalPct: 95.9, mix: { feat: 58, fix: 19, refactor: 18, infra: 5 } },
  { team: "결제플랫폼팀", members: 9, prodImpactScore: 86, weeklyDeploys: 19, changeFailurePct: 4.8, codeSurvivalPct: 93.6, mix: { feat: 48, fix: 29, refactor: 15, infra: 8 } },
  { team: "커머스백엔드팀", members: 14, prodImpactScore: 81, weeklyDeploys: 22, changeFailurePct: 5.2, codeSurvivalPct: 92.1, mix: { feat: 44, fix: 34, refactor: 14, infra: 8 } },
  { team: "모바일팀", members: 10, prodImpactScore: 79, weeklyDeploys: 8, changeFailurePct: 3.9, codeSurvivalPct: 94.7, mix: { feat: 54, fix: 26, refactor: 16, infra: 4 } },
  { team: "데이터 · ML팀", members: 10, prodImpactScore: 76, weeklyDeploys: 14, changeFailurePct: 7.4, codeSurvivalPct: 88.3, mix: { feat: 52, fix: 24, refactor: 10, infra: 14 } },
]

export const INITIAL_ACCESS_REQUESTS: AccessRequest[] = [
  { id: "REQ-904", requester: "김도현", department: "결제플랫폼팀", targetGroup: "platform/k8s-manifests", requestedRole: "Maintainer", reason: "결제 서비스 카나리 롤백 권한 (14일 임시)", requiresTwoPerson: true, approvalsCount: 1, status: "pending" },
  { id: "REQ-903", requester: "신예린", department: "프론트엔드팀", targetGroup: "frontend/design-system", requestedRole: "Developer", reason: "신규 입사 온보딩 PR 작성 권한", requiresTwoPerson: false, approvalsCount: 0, status: "pending" },
  { id: "REQ-902", requester: "정우성", department: "데이터엔지니어링팀", targetGroup: "infra/ci-templates", requestedRole: "Owner", reason: "GPU 러너 CI 템플릿 변수 관리 (7일 임시)", requiresTwoPerson: true, approvalsCount: 0, status: "pending" },
]

export const INITIAL_VULNS: VulnerabilityItem[] = [
  { id: "VULN-412", cve: "CVE-2026-4120", title: "urllib3 프록시 리다이렉트 시 Authorization 토큰 노출", severity: "critical", scanner: "Dependency", projectPath: "data/feature-store", status: "open" },
  { id: "VULN-411", cve: "CVE-2026-3891", title: "Spring WebFlux 요청 헤더 파싱 메모리 소진 (DoS)", severity: "high", scanner: "Dependency", projectPath: "backend/payment-service", status: "open" },
  { id: "VULN-410", cve: "CWE-798", title: "스테이징 테스트 픽스처 AWS 임시 키 패턴 탐지", severity: "high", scanner: "Secret", projectPath: "backend/payment-service", status: "open" },
  { id: "VULN-409", cve: "CVE-2026-3412", title: "Alpine OpenSSL 3.1.4 원격 인증서 검증 취약점", severity: "high", scanner: "Container", projectPath: "data/feature-store", status: "open" },
]

export const INITIAL_CLEANUP: CleanupCandidate[] = [
  { id: "C1", projectPath: "mobile/ios-app", category: "CI 아티팩트", sizeGb: 28.4, ageDays: 45, cleaned: false },
  { id: "C2", projectPath: "data/feature-store", category: "컨테이너 태그", sizeGb: 24.6, ageDays: 62, cleaned: false },
  { id: "C3", projectPath: "backend/order-service", category: "CI 아티팩트", sizeGb: 19.2, ageDays: 38, cleaned: false },
  { id: "C4", projectPath: "mobile/android-app", category: "미사용 LFS", sizeGb: 14.8, ageDays: 90, cleaned: false },
]

export const INITIAL_AUDIT: AuditEntry[] = [
  { id: "A1", time: "22:42", actor: "이준호", action: "Gitaly-02 읽기 트래픽 40% 분산", target: "gitaly-01/03", result: "성공" },
  { id: "A2", time: "21:18", actor: "오현우", action: "MR 승인 정책 강화 (2인 필수)", target: "platform/auth-service", result: "성공" },
  { id: "A3", time: "19:51", actor: "external_bot", action: "PAT 인증 실패 (5회 연속)", target: "API /v4/projects", result: "차단" },
  { id: "A4", time: "19:35", actor: "김지원", action: "레지스트리 DB 풀 확장 (64→128)", target: "registry-meta", result: "성공" },
]

export const INITIAL_UPGRADE_CHECKS = [
  { id: "u1", version: "17.11.7", label: "PostgreSQL & Gitaly 전체 스냅샷 백업 및 배치 마이그레이션 완료", done: true },
  { id: "u2", version: "18.2.8", label: "구 러너 등록 토큰 3대 → 인증 토큰 재등록 완료", done: true },
  { id: "u3", version: "18.2.8", label: "7개 저장소 .gitlab-ci.yml only/except → rules 전환", done: false },
  { id: "u4", version: "18.5.2", label: "무중단 롤링 업그레이드 리허설 및 스모크 테스트", done: false },
]
