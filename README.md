# 크툴루 보안 Agent (학생 프로젝트)

이 파일은 학생이 작성한 프로젝트 README입니다. 앱 폴더의 제공 문서 `on-client/README.md`는 고치지 않았습니다.
자세한 실행 절차·구성도·장애 안내·지원 범위는 [on-client/docs/STUDENT_RUNBOOK.md](on-client/docs/STUDENT_RUNBOOK.md)에 있습니다.
시연 순서, 만든 기능, 한계와 확인 근거는 [on-client/docs/STUDENT_DEMO.md](on-client/docs/STUDENT_DEMO.md)에 있습니다.

## 처음 실행하기

Windows PC에서 5분 정도 걸립니다. 계정이나 비밀번호는 필요 없고, 관리자 권한도 쓰지 않습니다.

**1. Node.js 확인**: PowerShell을 열고 아래를 입력합니다.

```
node -v
```

`v24`로 시작하는 번호가 나오면 다음으로 갑니다. 명령을 찾을 수 없다고 나오면 <https://nodejs.org>에서 Node.js 24를 설치하고 PowerShell을 새로 엽니다.

**2. 앱 받기**: [ZIP 내려받기](https://github.com/ddonni/kutulu/archive/refs/heads/master.zip)를 누르고 압축을 풉니다. Git을 쓴다면 `git clone https://github.com/ddonni/kutulu.git`도 됩니다.

**3. `on-client` 폴더에서 터미널 열기**: 압축을 푼 `kutulu-master` 폴더 안의 `on-client` 폴더를 파일 탐색기로 엽니다. `package.json`과 `src`, `student` 폴더가 보이면 맞는 위치입니다. 주소 표시줄에 `powershell`을 입력하고 Enter를 누릅니다.

**4. 실행**: 아래 한 줄을 입력합니다. PowerShell과 Git Bash에서 똑같이 쓸 수 있고, 따로 설치할 패키지는 없습니다.

```
node src/server.mjs --demo
```

`케셰브 예제: http://127.0.0.1:5189`가 나오면 켜진 것입니다("케셰브"는 시작 틀의 이름입니다). 이 창은 닫지 말고 그대로 둡니다.

**5. 화면 열기**: 브라우저에서 <http://127.0.0.1:5189>를 엽니다. 「관제 대시보드로 이동」을 누르고 「내 PC 값 측정」을 누릅니다. 몇 초 뒤 카드 네 개에 값이 나오면 성공입니다.

**6. 끄기**: 실행한 창에서 `Ctrl+C`를 누릅니다.

### 화면의 값 읽는 법

| 표시 | 뜻 |
|---|---|
| `[실측]` | 앱을 실행한 **그 PC에서 실제로 잰 값**입니다. 사람마다 다르게 나오는 것이 정상입니다. |
| `[예시]`, "예제 자료" | `--demo`로 켰을 때 보이는 설명용 값입니다. 실제 계정이나 보안 기록이 아닙니다. |
| "SDP 미연결" | 오류가 아닙니다. 회사 보안 서버에 연결하지 않고 켠 상태입니다. |
| "확인 불가" | 값을 읽지 못했습니다. 함께 나온 이유와 다음에 할 일을 봅니다. |

`--demo`를 빼고 `node src/server.mjs`로 켜면 예시 값 없이 시작합니다. 이때 계정과 보안 기록은 비어 있고 "연결을 확인할 수 없습니다"가 나오지만, 내 PC 값은 똑같이 잴 수 있습니다.

### 막혔을 때

| 보이는 것 | 원인 | 할 일 |
|---|---|---|
| `Cannot find module ...server.mjs` | `on-client` 폴더가 아닌 곳에서 실행함 | 3번으로 돌아가 `on-client` 폴더에서 다시 엽니다. |
| 아무 글자 없이 바로 끝남 | 앱이 이미 켜져 있거나 다른 프로그램이 5189 포트를 씀 | 먼저 켠 창에서 `Ctrl+C`를 누르고 다시 실행합니다. 그래도 같으면 아래 "다른 포트로 켜기"를 봅니다. |
| `npm.ps1`을 실행할 수 없다고 나옴 | PowerShell이 `npm` 스크립트를 막음 | `npm` 대신 4번의 `node` 명령을 씁니다. 보안 설정은 바꾸지 않아도 됩니다. |
| 브라우저에 연결할 수 없다고 나옴 | 앱이 꺼져 있음 | 실행한 창이 켜져 있는지 보고 4번을 다시 합니다. |
| "앱 서버 응답 없음" | 화면을 연 뒤 앱이 꺼짐 | 4번으로 다시 켜고 「다시 조회」를 누릅니다. |

**다른 포트로 켜기**: 터미널에 맞는 명령을 쓰고 브라우저에서 <http://127.0.0.1:5190>을 엽니다.

- PowerShell: `$env:ON_PORT=5190; node src/server.mjs --demo`
- Git Bash: `ON_PORT=5190 node src/server.mjs --demo`

해결되지 않으면 몇 번에서 막혔는지와 첫 오류 줄을 알려 주세요. 사용자 이름이나 비밀번호는 지우고 보냅니다.

## 목적

직원이 자기 계정·기기·세션, 업무 앱 접근 판정, 최근 접속 기록과 XDR 경보, 앱 안 AI 설명, 조치 요청 상태, 설치 패키지 취약점 조회 결과를 한 화면에서 확인하는 보안 Agent(화면 이름 "크툴루")입니다. 본인 범위의 정보만 다룹니다.

## 기능(학생 구현: `on-client/student/extension.mjs`)

| 단계 | 함수 | 기능 |
|---|---|---|
| 13 | `renderIdentity` | 로그인 사용자·기기·세션 표시 |
| 14 | `renderDecision` | 업무 앱 접근 판정·이유·시각, 요청 실패 구분 |
| 15 | `renderEvents` | 접속 기록·XDR 경보 목록, 필터, 상세 |
| 16 | `renderStatus` | 빈 상태·오류·알림·도움정보, 미지원 조치 안내 |
| 17 | `renderAiConnection` | 앱 내부 AI 연결 점검 결과와 실패 원인 |
| 18 | `renderExplanation` | 근거·규칙·상태에 연결된 AI 설명 |
| 19 | `renderAction` | 조치 제안·사람 확인·접수·실제 효과 구분 |
| 20 | `renderVulnerabilities` | 설치 패키지 정확한 버전과 OSV 조회 결과 |

22단계 뒤에는 관제 대시보드(상태 카드 네 개, 추이, 점검할 항목과 기록)를 더했습니다. 설명서 10장에 있습니다.

화면 틀·서버·연결 코드(`on-client/public`, `on-client/src`, `on-client/vendor`, `on-client/tools`)는 제공 코드이며 고치지 않았습니다.

## 구성

브라우저(`http://127.0.0.1:5189`) → 로컬 앱 서버(`on-client/src/server.mjs`) → 기존 접근 제어·XDR 시스템(`src/engine.mjs`, 기본 실행은 연결 없음) / CLCO 수업용 AI 게이트(`vendor/clco-http.mjs`) / OSV(`src/vulnerabilities/osv.mjs`). 구성도는 설명서 5장에 있습니다.

## 지원 환경과 버전

- 이 PC에서 확인: Windows 11 Pro, Node.js v24.22.1, npm 11.19.1, Windows PowerShell 5.1, Git 2.56.0
- 수업 기준(제공 문서): Node.js 24.19.0(22~24 지원). 외부 npm 의존성 없음, `npm install` 불필요
- 실행: 위 「처음 실행하기」를 따릅니다. `npm.cmd run demo`와 `npm.cmd start`도 같은 서버를 켭니다.

실제 SDP 연결, AI 사건 설명 성공, 조치 집행, 실제 OSV 조회는 아직 확인하지 못했습니다. 목록은 설명서 8장 "기다림(UNV)"에 있습니다. 비밀 값은 저장소에 두지 않습니다.

## 버전과 재현 기록

**검증 중인 버전**(v1.0 아님)입니다. 같은 커밋을 새 폴더에 받아 실행한 재현 기록, 데이터 보존 계획, 미해결 사항은 [on-client/docs/STUDENT_RELEASE_RECORD.md](on-client/docs/STUDENT_RELEASE_RECORD.md)에 있습니다. 이 기록은 22단계 제출 때의 것이며 그 뒤에 더한 관제 대시보드는 들어 있지 않습니다. 재현 기록은 학생 진술이며, 원문 검토 통과는 실행 성공 증명이 아닙니다.
