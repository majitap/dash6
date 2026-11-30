# GitLab Control Pro — Dash6

Apple.com/kr 키노트 미학에서 영감을 받은 엔터프라이즈 **GitLab 운영 · CI/CD · 생산성 · 거버넌스 대시보드**입니다.

- **Live Demo**: https://majitap.github.io/dash6/
- **Stack**: React 19 · TypeScript · Vite 6 · Tailwind CSS v4 · Recharts · Lucide Icons

## 주요 구성
1. **Keynote Hero (`#overview`)**: 풀블리드 피치 블랙(`#000000`) 스테이지, 스튜디오 아노다이즈드 알루미늄 비주얼, 실시간 클러스터 핵심 지표 4종.
2. **실시간 인프라 & 러너 (`#infra`)**: Dynamic Island 스타일 S1 장애 배너(완화/해결 인터랙션 연동), 6노드 실시간 CPU/RAM/디스크 매트릭스, 러너 8대 실시간 일시중지/재개/재시작 제어.
3. **CI/CD 파이프라인 (`#pipelines`)**: 기간별(`7/14/30/90일`) 성공률·처리량 AreaChart, 파이프라인 수동 실행, Apple Sheet 스타일 DAG 스테이지 · 콘솔 로그 · 실패 잡 즉시 재시도 모달.
4. **가용성 & 장애 대응 (`#availability`)**: 6대 핵심 서비스 90일 업타임 바, 진행/완화/종료 인시던트 카드 및 실시간 상태 전환.
5. **생산성 & 인력 레이더 (`#productivity`)**: 팀별 기여도, 활동 4사분면 산점도(엔지니어 상세 시트 모달), 저활동 · 허수 커밋 · 번아웃 신호 레이더.
6. **거버넌스 · 스토리지 · 업그레이드 (`#governance`)**: macOS 스타일 스토리지 볼륨 바 & 원클릭 정리, 2인 권한 결재 승인/반려, 취약점 조치, 실시간 감사 로그, GitLab v18.5.2 업그레이드 체크리스트.

## 로컬 실행
```bash
npm install
npm run dev
npm run build
```
