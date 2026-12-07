// 이 파일은 학생이 같은 프로젝트에서 이어서 구현합니다.
// 제공 UI를 받은 것만으로 단계 완료를 인정하지 않습니다.

// ---------- 13단계: 로그인 사용자·기기·세션 표시 (renderIdentity) ----------
// 기기 보안 상태 표시는 서버가 알려 준 값을 옮겨 적을 뿐이며 악성코드 검사·치료 기능이 아닙니다.
const DEVICE_STATUS_TEXT = { compliant: '보안 기준 충족', noncompliant: '보안 기준 미충족', unknown: '확인 불가' };
const SESSION_STATUS_TEXT = { active: '활성', expired: '만료', revoked: '철회됨', unknown: '확인 불가' };
// 정상으로 보이면 안 되는 값: 상태 문구에 더해 경고 색 클래스를 붙인다(색만으로 구분하지 않음).
const DEVICE_NORMAL = new Set(['compliant']);
const SESSION_NORMAL = new Set(['active']);
const MODE_TEXT = { demo: '예제 자료', disconnected: '연결 없음', unknown: '확인 불가' };

function make(tag, { className, text, state } = {}, children = []) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = String(text);
  if (state) node.dataset.state = state;
  for (const child of children) if (child) node.append(child);
  return node;
}

const textOf = (value, fallback = '이름 정보 없음') => (typeof value === 'string' && value ? value : fallback);
const knownOr = (map, value) => (typeof value === 'string' && Object.hasOwn(map, value) ? value : 'unknown');

// 자료의 mode 안내. loading·error 상태여도 전달받은 demo·disconnected·unknown 이면 함께 보여 준다.
function modeNotice(resource) {
  const mode = resource && typeof resource.mode === 'string' ? resource.mode : null;
  if (!mode || !Object.hasOwn(MODE_TEXT, mode)) return null;
  return make('p', { className: mode === 'demo' ? 'tag tag-demo' : 'state state-empty', text: `자료 상태: ${MODE_TEXT[mode]}`, state: mode });
}

// status 공통 처리: loading / error / ok 외(알 수 없는 상태 포함)는 확인 불가로 둔다.
function statusBox(resource, label) {
  const status = resource && typeof resource.status === 'string' ? resource.status : 'unknown';
  if (status === 'loading') return make('p', { className: 'state state-loading', text: `${label}: 불러오는 중`, state: 'loading' });
  if (status === 'error') {
    const message = textOf(resource.error && resource.error.message, '서버 메시지 없음');
    const prefix = resource.mode === 'unknown' ? '확인 불가' : '연결 실패';
    return make('p', { className: 'state state-error', text: `${label} ${prefix}: ${message}`, state: 'error' });
  }
  if (status !== 'ok') return make('p', { className: 'state state-empty', text: `${label}: 확인 불가`, state: 'unknown' });
  return null;
}

function deviceStatusLine(status) {
  const key = knownOr(DEVICE_STATUS_TEXT, status);
  const normal = DEVICE_NORMAL.has(key);
  return make('span', { className: normal ? 'state state-ok' : (key === 'unknown' ? 'state state-empty' : 'state state-error'),
    text: `기기 보안 상태: ${DEVICE_STATUS_TEXT[key]}`, state: key });
}

function sessionStatusLine(status) {
  const key = knownOr(SESSION_STATUS_TEXT, status);
  const normal = SESSION_NORMAL.has(key);
  return make('span', { className: normal ? 'state state-ok' : (key === 'unknown' ? 'state state-empty' : 'state state-error'),
    text: `세션 상태: ${SESSION_STATUS_TEXT[key]}`, state: key });
}

const idText = value => (typeof value === 'string' && value ? `ID ${value}` : 'ID 정보 없음');

// 현재 로그인한 계정·기기·세션(me). 오류·로딩이면 사용자 이름을 그리지 않는다.
function renderMe(me) {
  const section = make('section', { className: 'identity-me' }, [make('h3', { text: '현재 계정' }), modeNotice(me)]);
  const box = statusBox(me, '로그인 정보');
  if (box) { section.append(box); return section; }
  const data = me.data && typeof me.data === 'object' ? me.data : {};
  const user = data.user || {};
  const device = data.device || {};
  const session = data.session || {};
  section.append(make('dl', {}, [
    make('dt', { text: '사용자' }), make('dd', { text: `${textOf(user.label)} (${idText(user.id)})` }),
    make('dt', { text: '현재 기기' }), make('dd', {}, [make('span', { text: `${textOf(device.label)} (${idText(device.id)}) ` }), deviceStatusLine(device.status)]),
    make('dt', { text: '현재 세션' }), make('dd', {}, [make('span', { text: `${idText(session.id)} ` }), sessionStatusLine(session.status)]),
  ]));
  return section;
}

function renderList(resource, { title, label, empty, line }) {
  const section = make('section', {}, [make('h3', { text: title }), modeNotice(resource)]);
  const box = statusBox(resource, label);
  if (box) { section.append(box); return section; }
  const items = Array.isArray(resource.data) ? resource.data : [];
  if (!items.length) { section.append(make('p', { className: 'state state-empty', text: empty })); return section; }
  section.append(make('ul', {}, items.map(item => make('li', {}, line(item || {})))));
  return section;
}

function renderIdentityView({ me, devices, sessions } = {}) {
  const root = make('div', { className: 'identity-view' });
  root.append(
    renderMe(me),
    renderList(devices, { title: '내 기기 목록', label: '기기 목록', empty: '등록된 기기가 없습니다.',
      line: d => [make('span', { text: `${textOf(d.label)} (${idText(d.id)}) ` }), deviceStatusLine(d.status)] }),
    renderList(sessions, { title: '내 세션 목록', label: '세션 목록', empty: '표시할 세션이 없습니다.',
      line: s => [make('span', { text: `${idText(s.id)} ` }), sessionStatusLine(s.status)] }),
  );
  return root;
}

// ---------- 14단계: 업무 앱 접근 요청 결과 표시 (renderDecision) ----------
// allow 는 정책상 접근 허용이며 실제 앱 접속 성공을 보장하지 않습니다. challenge 의 확인 절차를 이 화면이 대신하지 않습니다.
const DECISION_TEXT = {
  allow: { label: '허용(allow)', note: '정책상 접근이 허용되었습니다. 실제 앱 접속 성공을 보장하지는 않습니다.' },
  deny: { label: '거부(deny)', note: '정책에 따라 접근이 거부되었습니다.' },
  challenge: { label: '추가 확인 필요(challenge)', note: '접근하려면 추가 확인이 필요합니다. 이 앱은 확인 절차를 대신 수행하지 않습니다.' },
  unknown: { label: '확인 불가(unknown)', note: '판정을 확인할 수 없습니다. 접근이 허용되지 않은 것으로 다루세요.' },
};

function timeText(value) {
  if (typeof value !== 'string' || !value) return '시각 정보 없음';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? `확인 불가(${value})` : `${date.toLocaleString('ko-KR')} (${value})`;
}

function renderDecisionView(input = {}) {
  const root = make('div', { className: 'decision-view' });
  const status = typeof input.status === 'string' ? input.status : 'unknown';
  const appId = typeof input.appId === 'string' && input.appId ? input.appId : null;
  const notice = modeNotice(input);
  // null 은 실제 DOM 에서 "null" 글자가 되므로 걸러서 넣는다.
  const add = (...nodes) => root.append(...nodes.filter(Boolean));

  if (status === 'idle') {
    add(make('p', { className: 'state state-empty', text: '앱을 골라 접속을 요청하세요.', state: 'idle' }));
    return root;
  }
  if (status === 'loading') {
    add(make('p', { className: 'state state-loading', text: `판정 확인 중${appId ? ` · 대상 앱 ${appId}` : ''}`, state: 'loading' }), notice);
    return root;
  }
  if (status === 'error') {
    const message = textOf(input.error && input.error.message, '서버 메시지 없음');
    add(
      make('p', { className: 'decision decision-failed', text: `요청 실패: ${message}`, state: 'request-failed' }),
      make('p', { text: '서버에서 판정을 받지 못했습니다. 이 결과는 거부 판정이 아니며, 접근이 허용된 것도 아닙니다.' }),
      appId ? make('p', { text: `대상 앱: ${appId}` }) : null,
      notice,
    );
    return root;
  }
  if (status !== 'ok') {
    add(make('p', { className: 'decision decision-unknown', text: DECISION_TEXT.unknown.label, state: 'unknown' }),
      make('p', { text: DECISION_TEXT.unknown.note }), notice);
    return root;
  }

  const data = input.data && typeof input.data === 'object' ? input.data : {};
  // 네 값이 아니면 허용으로 보이지 않게 확인 불가(unknown)로 처리합니다.
  const key = typeof data.decision === 'string' && Object.hasOwn(DECISION_TEXT, data.decision) ? data.decision : 'unknown';
  const info = DECISION_TEXT[key];
  add(
    make('p', { className: `decision decision-${key}`, text: `판정: ${info.label}`, state: key }),
    make('p', { text: info.note }),
    make('dl', {}, [
      make('dt', { text: '대상 앱' }), make('dd', { text: textOf(data.appId, appId ?? 'ID 정보 없음') }),
      make('dt', { text: '판정 이유' }), make('dd', { text: textOf(data.reason, '이유 정보 없음') }),
      make('dt', { text: '판정 시각' }), make('dd', { text: timeText(data.checkedAt) }),
    ]),
    notice,
  );
  return root;
}

// ---------- 15단계: 접속 기록·XDR 경보 목록과 상세 보기 (renderEvents) ----------
// 서버가 준 본인 기록(최근 40건까지)만 다룹니다. 전체 로그·다른 직원 기록·실시간 탐지가 아닙니다.
// 필터는 받은 배열 안에서만 거르며 서버에 다시 묻지 않습니다. 조치 버튼은 만들지 않습니다.
const KIND_TEXT = { access: '접속 기록', xdr: 'XDR 경보' };
const ACCESS_STATE_TEXT = { allowed: '허용됨', denied: '거부됨', unknown: '확인 불가' };

const withCode = (map, value) => {
  if (typeof value === 'string' && Object.hasOwn(map, value)) return `${map[value]}(${value})`;
  return `확인 불가(${typeof value === 'string' && value ? value : 'unknown'})`;
};
const timeOf = value => { const t = Date.parse(value); return Number.isNaN(t) ? -Infinity : t; };
const appText = appId => (typeof appId === 'string' && appId ? appId : '앱 확인 불가(appId 없음)');

function eventDetail(event) {
  const detail = make('section', { className: 'event-detail' });
  detail.dataset.studentEventDetail = event.id;
  const rows = (items, empty) => {
    const list = Array.isArray(items) ? items : [];
    if (!list.length) return make('p', { className: 'state state-empty', text: empty });
    return make('ul', {}, list.map(item => make('li', { text: `${textOf(item && item.id, 'ID 정보 없음')}: ${textOf(item && item.text, '내용 없음')}` })));
  };
  const state = event.state && typeof event.state === 'object' ? event.state : {};
  detail.append(
    make('h3', { text: `${event.id} 상세` }),
    make('dl', {}, [
      make('dt', { text: '사건 ID' }), make('dd', { text: event.id }),
      make('dt', { text: '업무 앱' }), make('dd', { text: appText(event.appId) }),
    ]),
    make('h4', { text: '근거(evidence)' }), rows(event.evidence, '근거 정보가 없습니다.'),
    make('h4', { text: '규칙(rules)' }), rows(event.rules, '규칙 정보가 없습니다.'),
    make('h4', { text: '상태(state)' }),
    make('dl', {}, [
      make('dt', { text: '접속 상태(access)' }), make('dd', { text: withCode(ACCESS_STATE_TEXT, state.access), state: knownOr(ACCESS_STATE_TEXT, state.access) }),
      make('dt', { text: '세션 상태(session)' }), make('dd', { text: withCode(SESSION_STATUS_TEXT, state.session), state: knownOr(SESSION_STATUS_TEXT, state.session) }),
      make('dt', { text: '기기 상태(device)' }), make('dd', { text: withCode(DEVICE_STATUS_TEXT, state.device), state: knownOr(DEVICE_STATUS_TEXT, state.device) }),
    ]),
  );
  // 16단계: 연결되지 않은 조치가 넘어온 경우에만 비활성 안내 버튼을 둡니다. 클릭 처리·요청 전송은 없습니다.
  const actions = Array.isArray(event.supportedActions) ? event.supportedActions.filter(a => typeof a === 'string' && a) : [];
  if (actions.length) {
    const buttons = actions.map(action => {
      const button = make('button', { text: `${action} 미지원` });
      button.type = 'button';
      button.disabled = true;
      return button;
    });
    detail.append(
      make('h4', { text: '조치(supportedActions)' }),
      make('p', { className: 'state state-empty', text: '아직 지원하지 않는 조치입니다. 조치 실행 연결은 준비 중이며, 이 버튼은 요청을 보내지 않습니다.', state: 'unsupported' }),
      make('div', { className: 'event-actions' }, buttons),
    );
  }
  return detail;
}

function filterSelect(name, values, describe, onChange) {
  const select = make('select');
  select.append(make('option', { text: '전체' }));
  select.lastChild.value = 'all';
  for (const value of values) {
    const option = make('option', { text: describe(value) });
    option.value = value;
    select.append(option);
  }
  select.value = 'all';
  select.addEventListener('change', onChange);
  return { select, label: make('label', { text: `${name} ` }, [select]) };
}

function renderEventsView(input = {}) {
  const root = make('div', { className: 'events-view' });
  const status = typeof input.status === 'string' ? input.status : 'unknown';
  const notice = modeNotice(input);
  const add = (...nodes) => root.append(...nodes.filter(Boolean));

  if (status === 'loading') { add(make('p', { className: 'state state-loading', text: '기록 불러오는 중', state: 'loading' }), notice); return root; }
  if (status === 'error') {
    const code = input.error && input.error.code;
    const message = textOf(input.error && input.error.message, '서버 메시지 없음');
    // 계약과 다른 응답은 일부만 믿지 않고 확인 불가로 둡니다. 이전 목록은 새 DOM 이라 남지 않습니다.
    add(make('p', { className: 'state state-error', state: code === 'CONTRACT_MISMATCH' ? 'unknown' : 'error',
      text: code === 'CONTRACT_MISMATCH' ? `기록을 불러오지 못했습니다: 확인 불가(${message})` : `기록을 불러오지 못했습니다: ${message}` }), notice);
    return root;
  }
  if (status !== 'ok') { add(make('p', { className: 'state state-empty', text: '기록 상태 확인 불가(unknown)', state: 'unknown' }), notice); return root; }

  // 받은 배열은 그대로 두고 복사본만 최신순으로 정렬합니다.
  const events = (Array.isArray(input.data) ? input.data.slice() : [])
    .filter(e => e && typeof e === 'object' && typeof e.id === 'string')
    .sort((a, b) => timeOf(b.at) - timeOf(a.at));
  if (!events.length) { add(make('p', { className: 'state state-empty', text: '표시할 기록이 없습니다.', state: 'empty' }), notice); return root; }

  const unique = pick => [...new Set(events.map(pick).filter(v => typeof v === 'string' && v))];
  const count = make('p', { className: 'muted' });
  const list = make('ul', { className: 'records' });
  const detailArea = make('div');
  let selectedId = null;

  const kind = filterSelect('기록 종류', unique(e => e.kind), v => withCode(KIND_TEXT, v), () => draw());
  const app = filterSelect('업무 앱', unique(e => e.appId), v => v, () => draw());
  const access = filterSelect('접속 상태', unique(e => e.state && e.state.access), v => withCode(ACCESS_STATE_TEXT, v), () => draw());

  function showDetail(event) {
    selectedId = event ? event.id : null;
    detailArea.replaceChildren(...(event ? [eventDetail(event)] : []));
  }

  function draw() {
    const shown = events.filter(e => (kind.select.value === 'all' || e.kind === kind.select.value)
      && (app.select.value === 'all' || e.appId === app.select.value)
      && (access.select.value === 'all' || (e.state && e.state.access) === access.select.value));
    count.textContent = `표시 ${shown.length}건 / 받은 기록 ${events.length}건`;
    list.replaceChildren(...shown.map(event => {
      const button = make('button', { text: `${event.id} 상세` });
      button.type = 'button';
      button.addEventListener('click', () => showDetail(event));
      const row = make('li', {}, [
        make('span', { text: `${event.id} · ${timeText(event.at)} · ${withCode(KIND_TEXT, event.kind)} · 앱 ${appText(event.appId)} · ${textOf(event.summary, '요약 없음')} ` }),
        button,
      ]);
      row.dataset.studentEventId = event.id;
      return row;
    }));
    if (!shown.length) list.append(make('li', { className: 'state state-empty', text: '필터에 맞는 기록이 없습니다.' }));
    // 필터로 가려진 기록의 상세는 남기지 않습니다.
    if (selectedId && !shown.some(e => e.id === selectedId)) showDetail(null);
  }

  add(notice, make('div', { className: 'event-filters' }, [kind.label, app.label, access.label]), count, list, detailArea);
  draw();
  return root;
}

// ---------- 16단계: 알림·빈 상태·오류·진단 정보 (renderStatus) ----------
// 다시 시도는 사용자가 위쪽 「다시 불러오기」를 직접 누를 때만 일어납니다. 실패한 조회를 학생 코드가 자동으로 다시 요청하지 않습니다.
// (맨 위 관제 대시보드의 PC 측정은 별도이며, 사용자가 누르거나 켤 때만 허용된 api.get 으로 읽습니다.)
const RETRY_TEXT = '다시 시도는 위쪽 다시 불러오기 버튼을 직접 누르세요.';
const TIMEOUT_CODES = new Set(['TIMEOUT', 'REQUEST_TIMEOUT', 'ENGINE_TIMEOUT']);
const SAFE_CODE = /^[A-Za-z0-9_.:-]{1,80}$/;
const safeCode = code => (typeof code === 'string' && SAFE_CODE.test(code) ? code : '코드 확인 불가');
// 진단 값이 열쇠·토큰처럼 보이면 화면과 복사본 모두에서 가립니다.
const SECRET_LIKE = /(?:eyJ[A-Za-z0-9_-]{8,}|\bsk-[A-Za-z0-9_-]{8,}|\bBearer\s|-----BEGIN|sb_secret_|ghp_|github_pat_)/i;
const safeValue = value => {
  if (typeof value !== 'string' || !value) return '확인 불가';
  if (SECRET_LIKE.test(value) || value.length > 200) return '[가림]';
  return value;
};

// 받침에 맞춰 을/를을 붙입니다(예: 기기 목록을, 세션 정보를).
const objectOf = word => {
  const code = word.charCodeAt(word.length - 1) - 0xac00;
  return `${word}${code >= 0 && code <= 11171 && code % 28 !== 0 ? '을' : '를'}`;
};

function failureLines(name, resource) {
  const code = resource.error && resource.error.code;
  const message = textOf(resource.error && resource.error.message, '서버 메시지 없음');
  const timeout = TIMEOUT_CODES.has(code);
  return [
    make('p', { className: 'state state-error', state: timeout ? 'timeout' : 'error',
      text: `${objectOf(name)} 불러오지 못했습니다${timeout ? '(시간 초과)' : ''}: ${message}` }),
    make('p', { text: RETRY_TEXT }),
  ];
}

function statusSection(title, resource, { name, empty, note, line }) {
  const section = make('section', {}, [make('h3', { text: title })]);
  if (note) section.append(make('p', { className: 'muted', text: note }));
  const notice = modeNotice(resource);
  if (notice) section.append(notice);
  const status = resource && typeof resource.status === 'string' ? resource.status : 'unknown';
  if (status === 'loading') { section.append(make('p', { className: 'state state-loading', text: `${name} 불러오는 중`, state: 'loading' })); return section; }
  if (status === 'error') { section.append(...failureLines(name, resource)); return section; }
  if (status !== 'ok') { section.append(make('p', { className: 'state state-empty', text: `${name} 확인 불가(unknown)`, state: 'unknown' })); return section; }
  const items = Array.isArray(resource.data) ? resource.data : [];
  if (!items.length) { section.append(make('p', { className: 'state state-empty', text: empty, state: 'empty' })); return section; }
  section.append(make('ul', {}, items.map(item => make('li', {}, line(item || {})))));
  return section;
}

function createStatusRenderer() {
  // 「도움정보 복사」 결과 안내. 다른 자료 때문에 다시 그려져도 같은 진단 결과에는 유지하고, 결과가 바뀌면 지웁니다.
  let copyFor = null;
  let copyMessage = '';

  return function renderStatusView(input = {}) {
    const root = make('div', { className: 'status-view' });
    const add = (...nodes) => root.append(...nodes.filter(Boolean));
    const topMode = typeof input.mode === 'string' && Object.hasOwn(MODE_TEXT, input.mode)
      ? make('p', { className: input.mode === 'demo' ? 'tag tag-demo' : 'state state-empty', text: `화면 자료 상태: ${MODE_TEXT[input.mode]}`, state: input.mode }) : null;

    const devices = statusSection('등록 기기', input.devices, {
      name: '기기 목록', empty: '등록된 기기가 없습니다.',
      line: d => [make('span', { text: `${textOf(d.label)} (${idText(d.id)}) · ` }), make('span', { text: withCode(DEVICE_STATUS_TEXT, d.status), state: knownOr(DEVICE_STATUS_TEXT, d.status) })],
    });
    const sessions = statusSection('현재 세션', input.sessions, {
      name: '세션 정보', empty: '현재 연결 없음',
      note: '현재 검증된 연결 하나만 표시합니다. 지난 세션 목록이 아닙니다.',
      line: s => [make('span', { text: `${idText(s.id)} · ` }), make('span', { text: withCode(SESSION_STATUS_TEXT, s.status), state: knownOr(SESSION_STATUS_TEXT, s.status) })],
    });

    const list = Array.isArray(input.notifications) ? input.notifications : [];
    const notifications = make('section', {}, [make('h3', { text: '알림' })]);
    if (!list.length) notifications.append(make('p', { className: 'state state-ok', text: '주의할 알림이 없습니다.', state: 'none' }));
    else notifications.append(make('ul', {}, list.map(n => make('li', {
      text: `자료 ${textOf(n && n.resource, '확인 불가')} · 코드 ${safeCode(n && n.code)} · ${textOf(n && n.message, '메시지 없음')}` }))));

    // 도움정보: 제공 화면이 조회해 넘긴 결과에서 여섯 항목만 보여 주고 복사합니다.
    const diag = input.diagnostics || {};
    const help = make('section', {}, [make('h3', { text: '도움정보' }),
      make('p', { className: 'muted', text: '도움을 요청할 때 전달할 수 있도록 아래 여섯 항목만 복사합니다. 버튼을 누를 때만 복사합니다.' })]);
    let safe = null;
    if (diag.status === 'ok' && diag.data && typeof diag.data === 'object') {
      const engine = diag.data.engine && typeof diag.data.engine === 'object' ? diag.data.engine : {};
      safe = { requestId: safeValue(diag.data.requestId), component: safeValue(diag.data.component), version: safeValue(diag.data.version),
        checkedAt: safeValue(diag.data.checkedAt), 'engine.mode': safeValue(engine.mode), 'engine.code': safeValue(engine.code) };
      help.append(make('dl', {}, Object.entries(safe).flatMap(([k, v]) => [make('dt', { text: k }), make('dd', { text: v })])));
    } else if (diag.status === 'loading') {
      help.append(make('p', { className: 'state state-loading', text: '도움정보 불러오는 중', state: 'loading' }));
    } else if (diag.status === 'error') {
      const code = diag.error && diag.error.code;
      help.append(make('p', { className: 'state state-error', state: TIMEOUT_CODES.has(code) ? 'timeout' : 'error',
        text: `도움정보를 불러오지 못했습니다${TIMEOUT_CODES.has(code) ? '(시간 초과)' : ''}: ${textOf(diag.error && diag.error.message, '서버 메시지 없음')}` }),
        make('p', { text: '다시 시도는 제공 화면의 「도움정보 불러오기」 버튼을 직접 누르세요.' }));
    } else {
      help.append(make('p', { className: 'state state-empty', text: '도움정보를 아직 불러오지 않았습니다. 제공 화면의 「도움정보 불러오기」 버튼을 직접 누르세요.', state: 'idle' }));
    }
    const key = safe ? JSON.stringify(safe) : null;
    if (key !== copyFor) { copyFor = key; copyMessage = ''; }
    const copyButton = make('button', { text: '도움정보 복사' });
    copyButton.type = 'button';
    copyButton.disabled = !safe;
    const copyStatus = make('p', { className: 'muted', text: copyMessage || (safe ? '' : '도움정보를 불러온 뒤 복사할 수 있습니다.') });
    copyButton.addEventListener('click', async () => {
      if (!safe) return;
      const text = JSON.stringify(safe, null, 2);
      try {
        await navigator.clipboard.writeText(text);
        copyMessage = '도움정보 여섯 항목을 클립보드에 복사했습니다.';
      } catch {
        copyMessage = '복사하지 못했습니다. 브라우저가 클립보드 접근을 허용하지 않았습니다. 위 값을 직접 선택해 복사하세요.';
      }
      copyStatus.textContent = copyMessage;
    });
    help.append(copyButton, copyStatus);

    add(topMode, devices, sessions, notifications, help);
    return root;
  };
}

// ---------- 17단계: 앱 내부 AI 연결 상태 (renderAiConnection, renderExplanation 기초) ----------
// 앱 서버가 점검한 결과만 보여 줍니다. 열쇠·주소 입력, 자동 재점검, 임의 모델·대체 연결은 없습니다.
// 연결 점검(모델 응답)은 사건 설명 실행이 아닙니다. 사건 설명은 보안 기록에서 따로 요청하고 확인합니다.
const AI_AUDIENCE_TEXT = { test: '시험 연결 점검(test)', verified: '앱 권한 확인 후 점검(verified)' };
const AI_MANUAL_RECHECK = '다시 점검은 「현재 API 연결 점검」 또는 「AI 연결 점검」 버튼을 직접 누르세요. 자동으로 다시 점검하지 않습니다.';
// 제공 화면이 넘기는 안전한 error.code 를 원인별로 나눕니다. 목록에 없는 코드는 확인 불가로 둡니다.
const AI_ERROR_GROUPS = [
  { codes: ['ON_AI_PROVISIONING_PENDING'], cause: '권한 준비 중',
    guide: '운영 측의 학생 계정·앱 권한 발급이 아직 끝나지 않았습니다. 학생 코드 오류가 아닙니다. 담당자에게 계정 연결과 앱 권한 확인을 요청하세요.' },
  { codes: ['AI_REQUEST_UNVERIFIED', 'SUBJECT_SCOPE_UNVERIFIED', 'ON_AI_AUTHORIZATION_CHANGED', 'ON_AI_INVALID_INPUT', 'ON_AI_INVALID_OUTPUT'], cause: '확인 불가',
    guide: '연결·권한·응답 상태를 확인할 수 없습니다. 담당자에게 계정 연결과 앱 권한 확인을 요청하세요.' },
  { codes: ['WB_CLCO_AUTH_REQUIRED'], cause: '인증 실패',
    guide: '보호 현황의 계정 연결을 다시 확인하고, 해결되지 않으면 담당자에게 확인하세요. Workbench 열쇠나 원본 열쇠를 복사하지 마세요.' },
  { codes: ['WB_CLCO_ACCESS_BLOCKED'], cause: '접근 제한',
    guide: '학생 앱의 AI 이용이 제한된 상태입니다. 계정 연결을 다시 확인하고 담당자에게 이용 권한을 확인하세요.' },
  { codes: ['WB_CLCO_COHORT_BUDGET_EXHAUSTED', 'WB_CLCO_LIMIT_REACHED'], cause: '사용량·이용 한도',
    guide: '반 사용량 또는 이용 한도에 도달했습니다. 담당자에게 확인하세요.' },
  { codes: ['WB_CLCO_SESSION_CLOSED'], cause: '이용 시간 아님', guide: '지금은 AI 이용 시간이 아닙니다. 이용 시간을 확인하세요.' },
  { codes: ['WB_CLCO_RATE_LIMITED', 'WB_CLCO_TIMEOUT', 'REQUEST_TIMEOUT', 'ENGINE_TIMEOUT', 'TIMEOUT'], cause: '요청 제한·시간 초과·네트워크',
    guide: '잠시 기다린 뒤 직접 다시 점검하세요.' },
  { codes: ['WB_CLCO_CANCELLED', 'CANCELLED', 'REQUEST_CANCELLED'], cause: '취소',
    guide: '요청을 취소했습니다. 이전 결과는 현재 결과가 아닙니다.' },
  { codes: ['ON_AI_MODEL_LIST_EMPTY', 'MODEL_NOT_CONFIGURED'], cause: '쓸 수 있는 모델 없음',
    guide: '현재 앱 권한으로 쓸 수 있는 모델이 없습니다. 담당자에게 모델 허용 설정 확인을 요청하세요.' },
];
const aiGroupOf = code => AI_ERROR_GROUPS.find(g => g.codes.includes(code))
  || { cause: '확인 불가', guide: '원인을 확인할 수 없습니다. 담당자에게 계정 연결과 앱 권한 확인을 요청하세요.' };

function aiErrorLines(error, what) {
  const code = safeCode(error && error.code);
  const group = aiGroupOf(code);
  return [
    make('p', { className: 'state state-error', text: `${what} 실패 · 원인: ${group.cause}`, state: 'error' }),
    make('dl', {}, [
      make('dt', { text: '오류 코드' }), make('dd', { text: code }),
      make('dt', { text: '메시지' }), make('dd', { text: textOf(error && error.message, '서버 메시지 없음') }),
      make('dt', { text: '안내' }), make('dd', { text: group.guide }),
    ]),
  ];
}

// 매번 현재 입력으로만 새로 그립니다. 다시 점검에 성공하거나 idle 로 돌아오면 이전 결과·오류가 남지 않습니다.
function renderAiConnectionView(input = {}) {
  const root = make('div', { className: 'ai-connection-view' });
  const add = (...nodes) => root.append(...nodes.filter(Boolean));
  const status = typeof input.status === 'string' ? input.status : 'unknown';
  const notice = modeNotice(input);

  if (status === 'idle') { add(make('p', { className: 'state state-empty', text: 'AI 연결 점검 전', state: 'idle' }), make('p', { className: 'muted', text: AI_MANUAL_RECHECK })); return root; }
  if (status === 'loading') {
    add(make('p', { className: 'state state-loading', text: 'AI 연결 점검 중', state: 'loading' }),
      make('p', { className: 'muted', text: '점검을 멈추려면 「AI 연결 점검 취소」를 누르세요. 취소 뒤 늦게 온 응답은 현재 결과가 아닙니다.' }), notice);
    return root;
  }
  if (status === 'error') { add(...aiErrorLines(input.error, 'AI 연결 점검'), make('p', { className: 'muted', text: AI_MANUAL_RECHECK }), notice); return root; }
  if (status !== 'ok') { add(make('p', { className: 'state state-empty', text: 'AI 연결 상태 확인 불가(unknown)', state: 'unknown' }), make('p', { className: 'muted', text: AI_MANUAL_RECHECK })); return root; }

  const data = input.data && typeof input.data === 'object' ? input.data : {};
  const audience = typeof data.audienceAuthorization === 'string' && Object.hasOwn(AI_AUDIENCE_TEXT, data.audienceAuthorization) ? data.audienceAuthorization : null;
  const modelCount = Number.isInteger(data.modelCount) && data.modelCount >= 0 ? `${data.modelCount}개` : '확인 불가';
  add(
    make('p', { className: audience === 'verified' ? 'state state-ok' : 'state state-empty', state: audience ?? 'unknown',
      text: `AI 연결 점검 결과: ${audience ? AI_AUDIENCE_TEXT[audience] : '점검 방식 확인 불가(unknown)'}` }),
    make('dl', {}, [
      make('dt', { text: '점검 방식' }), make('dd', { text: audience ? AI_AUDIENCE_TEXT[audience] : '확인 불가(unknown)' }),
      make('dt', { text: '응답 모델 수' }), make('dd', { text: modelCount }),
      make('dt', { text: '점검 시각' }), make('dd', { text: timeText(input.checkedAt) }),
    ]),
    audience === 'test' ? make('p', { text: '시험 연결 점검입니다. 운영 측 앱 권한 확인은 아직 끝나지 않았습니다(권한 준비 중).' }) : null,
    audience === 'verified' ? make('p', { text: '점검 시각 기준으로 앱 권한 확인과 모델 응답을 점검했습니다.' }) : null,
    make('p', { className: 'state state-empty', state: 'not-explained',
      text: '연결만 점검했습니다. 사건 설명은 아직 실행하지 않았습니다. 모델 목록 응답은 사건 설명 결과가 아닙니다. 사건 설명은 보안 기록에서 따로 요청하고 확인하세요.' }),
    make('p', { className: 'muted', text: AI_MANUAL_RECHECK }),
    notice,
  );
  return root;
}

// ---------- 18단계: 근거에 연결된 AI 보안 이벤트 설명 (renderExplanation 완성) ----------
// AI 설명은 해석이며 참고 정보입니다. 사실 판단은 근거 글과 연동 시스템이 알려 준 상태로 합니다.
// 설명·제안만으로 조치를 실행하지 않으며 실행 버튼도 만들지 않습니다.
const EXPLANATION_FAILURE_REASON = {
  ON_AI_INVALID_INPUT: '근거 부족: 설명에 필요한 사건 근거·규칙을 확인할 수 없습니다.',
  ON_AI_INVALID_OUTPUT: '근거가 맞지 않음: 응답 형식이나 근거 ID가 이 기록과 맞지 않습니다. AI가 이미 실행했다고 답한 설명도 쓸 수 없습니다.',
};
const STATE_FIELDS = [
  ['access', '접속', ACCESS_STATE_TEXT],
  ['session', '세션', SESSION_STATUS_TEXT],
  ['device', '기기', DEVICE_STATUS_TEXT],
];

// 받은 설명이 지금 고른 기록과 맞는지 다시 대조합니다. 맞지 않으면 까닭을 돌려주고 내용을 지어내지 않습니다.
function explanationMismatch(data, event) {
  const evidenceIds = new Set((Array.isArray(event.evidence) ? event.evidence : []).map(e => e && e.id).filter(Boolean));
  const supported = new Set(Array.isArray(event.supportedActions) ? event.supportedActions : []);
  if (typeof data.summary !== 'string' || !data.summary) return 'AI 요약이 없습니다.';
  if (!Array.isArray(data.evidenceIds) || !data.evidenceIds.length) return '인용한 근거 ID가 없습니다.';
  const missing = data.evidenceIds.filter(id => !evidenceIds.has(id));
  if (missing.length) return `이 기록에 없는 근거 ID를 인용했습니다: ${missing.map(id => safeCode(id)).join(', ')}`;
  if (data.executed !== false) return 'AI가 이미 실행했다고 답한 설명은 쓸 수 없습니다.';
  if (data.requiresHumanConfirmation !== true) return '사람 확인 필요 여부를 확인할 수 없습니다.';
  const proposals = Array.isArray(data.proposals) ? data.proposals : null;
  if (!proposals) return '제안 목록 형식을 확인할 수 없습니다.';
  for (const p of proposals) {
    if (!p || !supported.has(p.action)) return '연동 시스템이 지원하지 않는 조치를 제안했습니다.';
    if (!Array.isArray(p.evidenceIds) || !p.evidenceIds.length || p.evidenceIds.some(id => !evidenceIds.has(id))) return '제안의 근거 ID가 이 기록과 맞지 않습니다.';
  }
  return null;
}

function renderExplanationView(input = {}) {
  // 매번 새 DOM 을 만들어 다른 기록 선택·다시 불러오기·실패 때 이전 설명과 성공 속성이 남지 않습니다.
  const root = make('div', { className: 'explanation-view' });
  const add = (...nodes) => root.append(...nodes.filter(Boolean));
  const event = input.event && typeof input.event === 'object' && typeof input.event.id === 'string' && input.event.id ? input.event : null;
  const explanation = input.explanation && typeof input.explanation === 'object' ? input.explanation : {};
  const status = typeof explanation.status === 'string' ? explanation.status : 'unknown';
  const keepRecords = '기록은 그대로입니다. AI 연결·응답 문제는 과제 실패가 아닙니다.';

  // 1) 오류는 event 가 null 이어도 먼저 보여 줍니다(근거 부족 등).
  if (status === 'error') {
    const code = safeCode(explanation.error && explanation.error.code);
    add(
      make('p', { className: 'state state-error', state: 'error', text: `AI 설명 실패: ${textOf(explanation.error && explanation.error.message, '서버 메시지 없음')}` }),
      make('dl', {}, [
        make('dt', { text: '오류 코드' }), make('dd', { text: code }),
        make('dt', { text: '실패 이유' }), make('dd', { text: EXPLANATION_FAILURE_REASON[code] || `${aiGroupOf(code).cause}: ${aiGroupOf(code).guide}` }),
        event ? make('dt', { text: '사건 ID' }) : null, event ? make('dd', { text: event.id }) : null,
      ].filter(Boolean)),
      make('p', { text: keepRecords }),
    );
    return root;
  }
  if (!event) { add(make('p', { className: 'state state-empty', text: '보안 기록에서 기록을 먼저 고르세요.', state: 'no-event' })); return root; }
  if (status === 'loading') { add(make('p', { className: 'state state-loading', text: `AI 설명 요청 중 · 사건 ID ${event.id}`, state: 'loading' })); return root; }
  if (status !== 'ok') { add(make('p', { className: 'state state-empty', text: `사건 ID ${event.id}의 AI 설명은 아직 요청하지 않았습니다.`, state: 'idle' })); return root; }

  const data = explanation.data && typeof explanation.data === 'object' ? explanation.data : {};
  const mismatch = explanationMismatch(data, event);
  if (mismatch) {
    // 근거 불일치 화면에는 성공 속성을 붙이지 않습니다.
    add(make('p', { className: 'state state-error', state: 'mismatch', text: `AI 설명을 쓸 수 없습니다: 근거가 맞지 않음 · 사건 ID ${event.id}` }),
      make('p', { text: mismatch }), make('p', { text: keepRecords }));
    return root;
  }

  // 2) 성공한 설명에만 성공 속성을 붙입니다.
  root.dataset.studentExplanationEvent = event.id;
  const evidenceById = new Map(event.evidence.map(e => [e.id, e]));
  const rules = Array.isArray(event.rules) ? event.rules : [];
  const state = event.state && typeof event.state === 'object' ? event.state : {};
  const unknownStates = STATE_FIELDS.filter(([key, , map]) => knownOr(map, state[key]) === 'unknown');
  const supported = Array.isArray(event.supportedActions) ? event.supportedActions : [];

  add(
    make('h3', { text: 'AI 설명(참고용)' }),
    make('dl', {}, [
      make('dt', { text: '사건 ID' }), make('dd', { text: event.id }),
      make('dt', { text: 'AI 요약' }), make('dd', { text: data.summary }),
      make('dt', { text: '설명 시각' }), make('dd', { text: timeText(input.checkedAt) }),
    ]),
    make('p', { className: 'muted', text: 'AI 설명은 해석입니다. 사실 판단은 아래 근거 글과 연동 시스템이 알려 준 상태로 하세요.' }),
    // 3) 인용한 근거 ID 와 같은 id 의 근거 글, 규칙 id·글
    make('h4', { text: '인용한 근거' }),
    make('ul', {}, data.evidenceIds.map(id => make('li', { text: `${id} — ${textOf(evidenceById.get(id).text, '근거 글 없음')}` }))),
    make('h4', { text: '규칙' }),
    rules.length ? make('ul', {}, rules.map(r => make('li', { text: `${textOf(r && r.id, 'ID 정보 없음')} — ${textOf(r && r.text, '규칙 글 없음')}` })))
      : make('p', { className: 'state state-empty', text: '규칙 정보가 없습니다.' }),
    // 4) 현재 상태와 확인 불가 목록. unknown 을 정상·안전으로 바꾸지 않습니다.
    make('h4', { text: '현재 상태' }),
    make('dl', {}, STATE_FIELDS.flatMap(([key, name, map]) => [make('dt', { text: name }), make('dd', { text: withCode(map, state[key]), state: knownOr(map, state[key]) })])),
    make('h4', { text: '확인 불가 상태' }),
    unknownStates.length ? make('ul', {}, unknownStates.map(([key, name]) => make('li', { text: `${name}: 확인 불가(${typeof state[key] === 'string' && state[key] ? state[key] : 'unknown'})`, state: 'unknown' })))
      : make('p', { text: '없음' }),
    // 5)·6) 제안: 이유와 미실행 상태. 실행 버튼은 만들지 않습니다.
    make('h4', { text: 'AI 제안' }),
  );
  const proposals = data.proposals;
  if (!proposals.length) {
    add(make('p', { className: 'state state-empty', state: 'no-proposal', text: supported.length
      ? 'AI가 제안한 조치가 없습니다.'
      : '연동 시스템이 지원하는 조치가 없어 제안이 없습니다(정상).' }));
  } else {
    add(make('ul', {}, proposals.map(p => make('li', {
      text: `조치 ${p.action} · 이유: ${textOf(p.reason, '이유 없음')} · 근거 ${p.evidenceIds.join(', ')} · 사람 확인이 필요하며 실행되지 않았습니다.` }))));
  }
  add(make('p', { className: 'muted', text: '설명·제안만으로 보안 조치가 실행되지 않습니다.' }));
  return root;
}

// ---------- 19단계: 보안 조치 요청 상태와 실제 결과 구분 (renderAction) ----------
// 제안·사람 확인·서버 접수(ACK)·연동 시스템 효과 관측을 나눠 보여 줍니다.
// 학생 코드는 버튼·POST 요청·확인 티켓을 만들지 않습니다. 조작은 제공 화면 버튼으로만 합니다.
const RELOAD_BUTTON = '「원천 결과만 재조회」';
const ACTION_STATUS_TEXT = {
  idle: { label: '아직 미실행(idle)', note: '조치 제안은 아직 실행되지 않았습니다. 연동 시스템이 지원하는 조치가 있는 기록에서만 「조치 준비」 버튼이 나옵니다. 지금 기록처럼 지원 조치가 없으면 버튼이 나오지 않는 것이 정상입니다.' },
  loading: { label: '조치 준비 또는 결과 조회 중(loading)', note: '서버에 확인하는 중입니다. 결과는 아직 확인되지 않았으며 완료 아님입니다.' },
  prepared: { label: '준비됨·미실행(prepared)', note: '조치는 아직 실행되지 않았습니다. 아래 사건·근거·조치·실제 대상과 확인 기한을 읽고, 집행하려면 제공 화면의 「대상과 조치를 확인했으며 집행합니다」를 직접 누르세요.' },
  executing: { label: '서버에 전달 중(executing)', note: '사람 확인 후 서버에 전달하는 중입니다. 결과가 아직 없으며 완료 아님입니다.' },
  pending: { label: '서버 접수·처리 중(pending)', note: `서버가 요청을 받았습니다(ACK). 접수는 효과가 아니며 아직 완료 아님입니다. 결과는 ${RELOAD_BUTTON}로 직접 확인하세요.` },
  succeeded: { label: '효과 확인(succeeded)', note: '연동 시스템이 실제 효과를 관측했습니다.' },
  denied: { label: '거절(denied)', note: '연동 시스템이 이 조치를 거절했습니다.' },
  failed: { label: '실패(failed)', note: '연동 시스템에서 조치가 실패했습니다.' },
  unknown: { label: '결과 불명(unknown)', note: `성공으로도, 효과 없음으로도 판단하지 마세요. 다시 집행하지 말고 ${RELOAD_BUTTON}로 결과만 직접 재조회하세요.` },
  expired: { label: '확인 기한 지남(expired)', note: '이번 준비로는 집행할 수 없습니다. 현재 기록에서 조치를 다시 준비하세요.' },
  error: { label: '요청 처리 안 됨(error)', note: '요청이 처리되지 않았습니다. 아래 오류 코드와 메시지를 확인하세요.' },
};
const ACTION_STATE_CLASS = { succeeded: 'state state-ok', denied: 'state state-error', failed: 'state state-error', error: 'state state-error',
  unknown: 'state state-empty', expired: 'state state-empty', loading: 'state state-loading', executing: 'state state-loading', pending: 'state state-loading' };

function renderActionView(input = {}) {
  // 새 값이 올 때마다 새 DOM 을 만들어 이전 대상·요청·결과가 남지 않게 합니다.
  const root = make('div', { className: 'action-view' });
  const add = (...nodes) => root.append(...nodes.filter(Boolean));
  let status = typeof input.status === 'string' && Object.hasOwn(ACTION_STATUS_TEXT, input.status) ? input.status : 'unknown';
  const observation = input.observation && typeof input.observation === 'object' ? input.observation : null;
  // succeeded 는 effectApplied === true 가 관측됐을 때만 효과 확인입니다. 아니면 결과 불명으로 둡니다.
  const downgraded = status === 'succeeded' && !(observation && observation.effectApplied === true);
  if (downgraded) status = 'unknown';
  const info = ACTION_STATUS_TEXT[status];
  const event = input.event && typeof input.event === 'object' && typeof input.event.id === 'string' ? input.event : null;
  const receipt = input.receipt && typeof input.receipt === 'object' ? input.receipt : null;
  const target = input.target && typeof input.target === 'object' ? input.target : null;

  if (event) root.dataset.studentActionEvent = event.id;
  if (receipt && typeof receipt.requestId === 'string' && receipt.requestId) root.dataset.studentActionRequest = receipt.requestId;

  add(
    make('p', { className: ACTION_STATE_CLASS[status] || 'state state-empty', text: `조치 상태: ${info.label}`, state: status }),
    make('p', { text: info.note }),
    downgraded ? make('p', { text: '서버가 succeeded 를 보냈지만 effectApplied: true 관측이 없어 결과 불명으로 표시합니다.' }) : null,
  );

  // 현재 의도: 받은 값만 글자로 보여 줍니다.
  const rows = [];
  const row = (k, v) => { if (v !== undefined && v !== null && v !== '') rows.push(make('dt', { text: k }), make('dd', { text: String(v) })); };
  if (event) {
    row('사건 ID', event.id);
    const ids = (Array.isArray(event.evidence) ? event.evidence : []).map(e => e && e.id).filter(Boolean);
    row('근거 ID', ids.length ? ids.join(', ') : null);
  }
  row('조치(actionId)', typeof input.actionId === 'string' ? input.actionId : null);
  if (target) { row('실제 대상(target.id)', target.id); row('대상 세대(target.generation)', Number.isSafeInteger(target.generation) ? target.generation : null); }
  if (receipt) { row('요청 ID(requestId)', receipt.requestId); row('영수증 ID(receiptId)', receipt.receiptId); row('버전(version)', Number.isSafeInteger(receipt.version) ? receipt.version : null); }
  if (status === 'prepared') row('사람 확인 기한', typeof input.confirmationExpiresAt === 'string' ? timeText(input.confirmationExpiresAt) : '확인 기한 정보 없음');
  if (rows.length) add(make('dl', {}, rows));

  // 중복 방지: 같은 요청의 재응답·이전 조회는 새 집행이나 최신 결과가 아닙니다.
  if (receipt && receipt.replayed === true) add(make('p', { text: '같은 요청 ID에 대한 서버의 기존 결과입니다(replayed: true). 새로 집행한 것이 아닙니다.' }));
  if (receipt && receipt.superseded === true) add(make('p', { text: '이전 조회 결과는 최신 결과를 대신하지 않습니다(superseded).' }));

  if (status === 'succeeded') {
    add(make('dl', {}, [
      make('dt', { text: '관측 시각' }), make('dd', { text: timeText(observation.observedAt) }),
      make('dt', { text: '실제 효과' }), make('dd', { text: 'effectApplied: true' }),
      make('dt', { text: '영수증 ID(receiptId)' }), make('dd', { text: textOf(receipt && receipt.receiptId, '확인 불가') }),
    ]));
  } else if (observation && typeof observation.effectApplied === 'boolean') {
    add(make('p', { text: `연동 시스템 관측 ${timeText(observation.observedAt)} · effectApplied: ${observation.effectApplied}` }));
  }
  if (['denied', 'failed'].includes(status) && typeof input.message === 'string' && input.message) add(make('p', { text: `메시지: ${input.message}` }));
  if (input.error && typeof input.error === 'object') {
    add(make('p', { className: 'state state-error', text: `오류 코드 ${safeCode(input.error.code)}: ${textOf(input.error.message, '서버 메시지 없음')}`, state: 'error' }));
  }
  add(make('p', { className: 'muted', text: '「조치 화면 취소」는 화면만 비웁니다. 이미 서버에 전달된 조치의 효과를 되돌리지 않습니다.' }));
  return root;
}

// ---------- 20단계: 설치 패키지 버전과 알려진 취약점 조회 결과 (renderVulnerabilities) ----------
// 서버가 package-lock.json 과 설치된 node_modules 메타데이터를 대조해 얻은 정확한 버전만 보여 줍니다.
// OSV 는 알려진 취약점 데이터베이스입니다. 조회 결과가 없다는 사실만으로 패키지나 앱이 안전하다고 보장하지 않습니다.
// 조회 실패·미조회는 "취약점 없음"이 아닙니다. 학생 코드는 서버에 직접 조회하지 않습니다.
const SCAN_STATUS_TEXT = {
  complete: '모두 조회(complete)',
  partial: '일부 조회 실패(partial)',
  not_checked: '아직 조회 안 함(not_checked)',
  not_configured: '조회 준비 미완료(not_configured)',
  unverifiable: 'lock 파일 확인 불가(unverifiable)',
};
const SCAN_STATUS_NOTE = {
  complete: '조회 대상 패키지를 모두 OSV에 조회했습니다. 알려진 항목이 없다는 결과도 안전 보장은 아닙니다.',
  partial: '일부 패키지의 조회가 실패했습니다. 이미 받은 취약점 ID는 그대로 보여 주며, 실패한 패키지는 "취약점 없음"이 아닙니다.',
  not_checked: '승인된 공개 조회 대상 패키지가 없어 조회하지 않았습니다. "취약점 없음"이 아닙니다. 허용 패키지는 운영자가 준비합니다.',
  not_configured: '조회 대상 프로젝트 설정이 필요해 조회하지 않았습니다. "취약점 없음"이 아닙니다. 대상 경로는 운영자가 준비합니다.',
  unverifiable: 'package-lock.json을 확인할 수 없어 조회하지 않았습니다. "취약점 없음"이 아닙니다.',
};
const EXACT_VERSION = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/;

function packageStatusOf(pkg, vulns) {
  if (pkg.status === 'known_vulnerabilities') return { text: '알려진 항목 있음(known_vulnerabilities)', cls: 'state state-error', state: 'known_vulnerabilities' };
  if (pkg.status === 'none_found') return { text: '알려진 항목 없음(none_found) · 이 조회 범위에서 OSV에 알려진 항목이 없다는 뜻이며 안전 보장은 아닙니다', cls: 'state state-ok', state: 'none_found' };
  if (pkg.status === 'unverifiable' && vulns.length) return { text: '일부 확인·전체 조회 확인 불가(unverifiable)', cls: 'state state-error', state: 'unverifiable' };
  return { text: '조회 확인 불가(unverifiable) · 취약점 없음이 아님', cls: 'state state-empty', state: 'unverifiable' };
}

function renderVulnerabilitiesView(input = {}) {
  // 새 결과마다 새 DOM 을 만들어, 조회 중·오류일 때 이전 표가 현재 결과처럼 남지 않습니다.
  const root = make('div', { className: 'vulnerabilities-view' });
  const add = (...nodes) => root.append(...nodes.filter(Boolean));
  const status = typeof input.status === 'string' ? input.status : 'unknown';
  const notice = modeNotice(input);

  if (status === 'idle') { add(make('p', { className: 'state state-empty', text: '조회 전', state: 'idle' }), make('p', { className: 'muted', text: '제공 화면의 「설치 패키지 조회」를 직접 누르면 조회합니다.' })); return root; }
  if (status === 'loading') { add(make('p', { className: 'state state-loading', text: '조회 중', state: 'loading' }), make('p', { className: 'muted', text: '멈추려면 「패키지 조회 취소」를 누르세요. 취소 뒤 늦게 온 응답은 현재 결과가 아닙니다.' }), notice); return root; }
  if (status === 'error') {
    add(make('p', { className: 'state state-error', state: 'error', text: `조회 실패: ${textOf(input.error && input.error.message, '서버 메시지 없음')}` }),
      make('p', { text: `오류 코드 ${safeCode(input.error && input.error.code)} · 조회 실패는 "취약점 없음"이 아닙니다. 다시 조회는 「설치 패키지 조회」를 직접 누르세요.` }), notice);
    return root;
  }
  if (status !== 'ok') { add(make('p', { className: 'state state-empty', text: '조회 상태 확인 불가(unknown)', state: 'unknown' })); return root; }

  const data = input.data && typeof input.data === 'object' ? input.data : {};
  const scan = typeof data.status === 'string' && Object.hasOwn(SCAN_STATUS_TEXT, data.status) ? data.status : null;
  add(
    make('p', { className: scan === 'complete' ? 'state state-ok' : scan === 'partial' ? 'state state-error' : 'state state-empty', state: scan ?? 'unknown',
      text: `전체 조회 상태: ${scan ? SCAN_STATUS_TEXT[scan] : '확인 불가(unknown)'}` }),
    make('p', { text: scan ? SCAN_STATUS_NOTE[scan] : '조회 상태를 확인할 수 없습니다. "취약점 없음"이 아닙니다.' }),
  );
  // 전달된 값만 표시합니다(설정·확인 불가일 때는 lock 정보가 없습니다).
  const summary = [];
  const row = (k, v) => { if (v !== undefined && v !== null && v !== '') summary.push(make('dt', { text: k }), make('dd', { text: String(v) })); };
  row('lockfileVersion', data.lockfileVersion);
  row('lockfileHash', data.lockfileHash);
  row('조회 시각(checkedAt)', typeof data.checkedAt === 'string' ? timeText(data.checkedAt) : null);
  row('상태 코드', typeof data.code === 'string' ? safeCode(data.code) : null);
  row('조회에서 제외한 패키지 수', data.excluded && Number.isSafeInteger(data.excluded.count) ? `${data.excluded.count}개` : null);
  if (summary.length) add(make('dl', {}, summary));

  const packages = Array.isArray(data.packages) ? data.packages : [];
  if (!packages.length) {
    add(make('p', { className: 'state state-empty', text: '표시할 패키지 조회 결과가 없습니다.', state: 'empty' }), notice);
    return root;
  }
  const list = make('ul', { className: 'package-list' });
  for (const pkg of packages) {
    if (!pkg || typeof pkg !== 'object') continue;
    const name = textOf(pkg.name, '이름 확인 불가');
    const exact = typeof pkg.version === 'string' && EXACT_VERSION.test(pkg.version);
    const vulns = Array.isArray(pkg.vulnerabilities) ? pkg.vulnerabilities.filter(v => v && typeof v.id === 'string') : [];
    const info = packageStatusOf(pkg, vulns);
    const item = make('li', {}, [
      make('p', { text: `${name} · 설치 버전 ${exact ? pkg.version : `확인 불가(받은 값: ${textOf(pkg.version, '없음')})`}` }),
      make('p', { className: info.cls, text: info.text, state: info.state }),
      make('p', { className: 'muted', text: `출처(source) ${textOf(pkg.source, '확인 불가')} · 조회 시각 ${timeText(pkg.checkedAt)}` }),
      // 일부 조회 실패여도 이미 받은 취약점 ID 는 지우지 않습니다.
      vulns.length ? make('ul', {}, vulns.map(v => make('li', { text: `${v.id} · 수정 시각(modified) ${timeText(v.modified)}` }))) : null,
    ]);
    item.dataset.studentPackageName = name;
    if (exact) item.dataset.studentPackageVersion = pkg.version;
    list.append(item);
  }
  add(list, make('p', { className: 'muted', text: 'OSV는 알려진 취약점 데이터베이스입니다. 결과가 없다는 사실만으로 패키지나 앱 전체가 안전하다고 보장하지 않습니다.' }), notice);
  return root;
}

// ---------- 마무리: 관제 대시보드 (renderStatus 맨 위) ----------
// 핵심 기능 3가지(상태 카드 네 개 → 추이 → 점검할 항목과 기록)를 먼저 보이고, 구간 요약과 설정 상세는 접어 둡니다. 기존 16단계 상태 화면은 그 아래에 그대로 둡니다.
// [실측] 은 api.get('/api/pc/status') 로 이 PC 에서 잰 값, [예시] 는 demo 실행의 설명용 값입니다. 둘을 합치지 않습니다.
// 기본은 버튼을 누를 때 한 번만 잽니다. 10초 자동 측정은 사용자가 켤 때만 돌고, 실패하면 스스로 다시 시도하지 않고 꺼집니다.
// 추이는 이 화면을 열어 둔 동안의 값만 메모리에 둡니다. 저장하지 않으므로 새로고침하면 지워집니다.
const PC_PATH = '/api/pc/status';
const PC_MAX_AGE_MS = 60000;
const AUTO_INTERVAL_MS = 10000;
const TREND_LIMIT = 30;
const TREND_SERIES = [
  { key: 'cpu', label: 'CPU', color: '#2357c6' },
  { key: 'memory', label: '메모리', color: '#b45309' },
];
// 점검 안내 기준. 메모리·디스크는 제공 카드 「내 PC 상태」와 같은 값이며 안전·침해 판정 기준이 아닙니다.
const CHECK_RULES = { cpuPercent: 90, cpuStreak: 3, memoryPercent: 85, diskFreePercent: 10 };

const isAmount = n => typeof n === 'number' && Number.isFinite(n) && n >= 0;
const isCount = n => Number.isSafeInteger(n) && n >= 0;
const percentText = n => `${n.toFixed(1)}%`;
const gbText = n => `${(n / 1024 ** 3).toFixed(1)} GB`;
const clockText = ms => new Date(ms).toLocaleTimeString('ko-KR');

// 제공 서버가 알려 준 이유를 옮겨 적습니다. 권한이 없어도 관리자 실행을 권하지 않습니다.
const PC_REASON_TEXT = {
  permission_denied: '일반 권한으로 읽을 수 없음',
  unsupported: '이 운영체제에서 지원하지 않음',
  timeout: '시간 초과',
  cancelled: '측정이 취소됨',
  query_failed: '조회 실패',
  invalid_sample: '측정값이 올바르지 않음',
  invalid_response: '응답 값이나 단위를 확인할 수 없음',
};
// 읽지 못한 이유마다 사용자가 할 일을 하나씩 안내합니다. 예시 값이나 이전 값으로 채우지 않습니다.
const RETRY_STEP = '「다시 조회」를 누르세요. 계속 실패하면 제공 「내 PC 상태」 카드에서도 같은지 확인하세요.';
const PC_NEXT_STEP = {
  [PC_REASON_TEXT.permission_denied]: '관리자 권한으로 바꾸지 말고 확인 불가로 두세요. 꼭 필요하면 담당자에게 문의하세요.',
  [PC_REASON_TEXT.unsupported]: '이 PC에서는 볼 수 없는 항목입니다. 나머지 항목만 확인하세요.',
  [PC_REASON_TEXT.timeout]: '잠시 기다린 뒤 「다시 조회」를 누르세요.',
  '앱 서버 응답 없음': '앱을 켠 터미널 창을 확인하세요. 꺼져 있으면 앱을 다시 켠 뒤 「다시 조회」를 누르세요.',
  '이 앱 판에서 지원하지 않음': '제공 「내 PC 상태」 카드에서 값을 확인하세요.',
};
const PC_NAMES = { cpu: 'CPU', memory: '메모리', disk: '디스크', network: '네트워크 구성', firewall: '방화벽', events: 'Windows 기록' };
const PC_KEYS = ['cpu', 'memory', 'disk', 'network', 'firewall', 'events'];

// 측정 구간 요약. 실제로 읽은 값만 셈에 넣고, 읽지 못한 측정을 0 이나 앞뒤 값으로 채우지 않습니다.
// 평균은 측정한 횟수로 나눈 값입니다. 측정 사이에 있었던 변화는 알 수 없습니다.
const SUMMARY_ROWS = [
  { key: 'cpu', label: 'CPU 사용률(%)', format: percentText },
  { key: 'memory', label: '메모리 사용률(%)', format: percentText },
  { key: 'memoryUsed', reasonKey: 'memory', label: '메모리 사용량(GB)', format: n => gbText(n) },
  { key: 'diskFree', reasonKey: 'disk', label: '디스크 남은 공간(GB)', format: n => gbText(n) },
];
function summarize(samples, { key, reasonKey = key }) {
  const valid = samples.filter(s => s[key] !== null);
  const reasons = [...new Set(samples.filter(s => s[key] === null).map(s => s.reasons[reasonKey] || '이유 확인 불가'))];
  const missing = samples.length - valid.length;
  if (valid.length < 2) return { count: valid.length, missing, reasons };
  const low = valid.reduce((a, b) => (b[key] < a[key] ? b : a));
  const high = valid.reduce((a, b) => (b[key] > a[key] ? b : a));
  return { count: valid.length, missing, reasons, low: { value: low[key], at: low.at }, high: { value: high[key], at: high.at },
    average: valid.reduce((sum, s) => sum + s[key], 0) / valid.length };
}

// 응답 형식과 값의 범위를 확인합니다. 맞지 않는 항목은 0 이나 정상으로 채우지 않고 null(확인 불가)로 둡니다.
function readPcStatus(data, now) {
  const at = data && typeof data.measuredAt === 'string' ? Date.parse(data.measuredAt) : NaN;
  if (!data || data.schema !== 'aleph.on.pc-status.v1' || data.source !== 'local-pc' || !Number.isFinite(at) || Math.abs(now - at) > PC_MAX_AGE_MS) return null;
  const metrics = data.metrics && typeof data.metrics === 'object' ? data.metrics : {};
  const metric = key => (metrics[key] && metrics[key].state === 'ok' ? metrics[key] : null);
  const cpu = metric('cpu'), memory = metric('memory'), disk = metric('disk'), network = metric('network'), firewall = metric('firewall'), events = metric('events');
  const profiles = firewall && Array.isArray(firewall.profiles) ? firewall.profiles : [];
  const profilesOk = profiles.length === 3 && ['Domain', 'Private', 'Public'].every(name => profiles.some(p => p && p.name === name && typeof p.enabled === 'boolean'));
  const reading = {
    at,
    cpu: cpu && isAmount(cpu.usagePercent) && cpu.usagePercent <= 100 ? { percent: cpu.usagePercent } : null,
    memory: memory && isAmount(memory.usedBytes) && isAmount(memory.totalBytes) && memory.totalBytes > 0 && memory.usedBytes <= memory.totalBytes
      ? { percent: memory.usedBytes / memory.totalBytes * 100, used: memory.usedBytes, total: memory.totalBytes } : null,
    disk: disk && isAmount(disk.freeBytes) && isAmount(disk.totalBytes) && disk.totalBytes > 0 && disk.freeBytes <= disk.totalBytes
      ? { percent: disk.freeBytes / disk.totalBytes * 100, free: disk.freeBytes, total: disk.totalBytes } : null,
    network: network && isCount(network.interfaceCount) && isCount(network.ipv4Count) ? { interfaces: network.interfaceCount, ipv4: network.ipv4Count } : null,
    firewall: profilesOk ? { off: profiles.filter(p => !p.enabled).map(p => p.name), profiles: profiles.map(p => ({ name: p.name, enabled: p.enabled })) } : null,
    events: events && isCount(events.warningCount) && isCount(events.errorCount) && typeof events.truncated === 'boolean'
      ? { warning: events.warningCount, error: events.errorCount, truncated: events.truncated } : null,
  };
  reading.reasons = Object.fromEntries(PC_KEYS.filter(key => !reading[key]).map(key => {
    const raw = metrics[key];
    const code = raw && raw.state !== 'ok' && Object.hasOwn(PC_REASON_TEXT, raw.reason) ? raw.reason : 'invalid_response';
    return [key, PC_REASON_TEXT[code]];
  }));
  return reading;
}

const STATUS_CARDS = [
  { key: 'cpu', title: 'CPU 사용', value: v => percentText(v.percent), note: () => '약 0.2초 동안 잰 값' },
  { key: 'memory', title: '메모리 사용', value: v => percentText(v.percent), note: v => `${gbText(v.used)} / ${gbText(v.total)}` },
  { key: 'disk', title: '디스크 여유', value: v => percentText(v.percent), note: v => `${gbText(v.free)} 여유 / ${gbText(v.total)}` },
  { key: 'firewall', title: '방화벽', value: v => (v.off.length ? `${v.off.length}개 꺼짐` : '3개 켜짐'), note: v => (v.off.length ? `꺼진 프로필: ${v.off.join(', ')}` : 'Windows 설정값 · 안전 판정 아님') },
];

// 네트워크 구성·방화벽·Windows 기록. 제공 서버가 일반 권한으로 읽은 값만 보여 주며 설정을 바꾸지 않습니다.
const PC_SETTINGS = [
  { key: 'network', title: '네트워크 구성', value: v => `인터페이스 ${v.interfaces}개 · IPv4 구성 ${v.ipv4}개`, note: '이 PC의 구성 개수입니다. 인터넷 접속이나 SDP 연결을 확인한 결과가 아닙니다.' },
  { key: 'firewall', title: 'Windows 방화벽 설정', value: v => v.profiles.map(p => `${p.name} ${p.enabled ? '켜짐' : '꺼짐'}`).join(' · '), note: '설정을 읽기만 하며 바꾸지 않습니다. 켜져 있다는 것만으로 안전하다고 판정하지 않습니다.' },
  { key: 'events', title: 'Windows 기록(System·Application, 최근 24시간)', value: v => `경고 ${v.warning}건 · 오류 ${v.error}건${v.truncated ? ' (최대 5,000건까지 센 일부 집계)' : ''}`, note: '이 건수는 침해나 공격 탐지 결과가 아닙니다. 기록 내용은 읽지 않고 건수만 셉니다.' },
];

// SDP 서버 연결은 앱이 불러온 계정·기록 응답의 mode 로만 판단합니다. 내 PC 측정 결과는 쓰지 않습니다.
function sdpState(input) {
  const loading = [input.devices, input.sessions].some(r => r && r.status === 'loading');
  if (loading) return { key: 'loading', cls: 'state state-loading', label: 'SDP 연결 확인 중', note: '앱 서버의 응답을 기다리고 있습니다.' };
  const codes = (Array.isArray(input.notifications) ? input.notifications : []).map(n => n && n.code);
  if (codes.some(code => code === 'NETWORK_ERROR' || TIMEOUT_CODES.has(code))) return { key: 'unknown', cls: 'state state-empty', label: 'SDP 연결 확인 불가', note: '이유: 앱 서버 응답 없음 또는 시간 초과. 앱을 다시 켠 뒤 「다시 불러오기」를 직접 누르세요.' };
  if (input.mode === 'disconnected') return { key: 'disconnected', cls: 'state state-empty', label: 'SDP 미연결', note: '계정·업무 앱 판정·보안 기록을 줄 SDP 서버에 연결되어 있지 않습니다. 연결 설정은 담당자가 준비합니다.' };
  if (input.mode === 'demo') return { key: 'demo', cls: 'state state-empty', label: 'SDP 미연결', note: 'demo 실행입니다. 화면의 계정·판정·보안 기록은 [예시]이며 SDP 서버에서 온 값이 아닙니다.' };
  if (input.mode === 'connected') return { key: 'connected', cls: 'state state-ok', label: 'SDP 연결 응답 확인', note: '앱 서버가 연결된 응답을 보냈습니다. 업무 앱 접근이 허용됐다는 뜻은 아닙니다.' };
  return { key: 'unknown', cls: 'state state-empty', label: 'SDP 연결 확인 불가', note: '이유: 자료마다 연결 상태가 다르거나 확인할 수 없습니다.' };
}

// 관찰한 사실과 확인할 일을 함께 적습니다. 관찰이 없다는 것을 안전으로 바꾸지 않습니다.
function checkItems(reading, samples) {
  const items = [];
  const recent = samples.slice(-CHECK_RULES.cpuStreak);
  if (recent.length === CHECK_RULES.cpuStreak && recent.every(s => s.cpu !== null && s.cpu >= CHECK_RULES.cpuPercent)) {
    items.push(`CPU가 연속 ${CHECK_RULES.cpuStreak}번 ${CHECK_RULES.cpuPercent}% 이상입니다. 작업 관리자에서 어떤 프로그램인지 확인하세요.`);
  }
  if (reading.memory && reading.memory.percent >= CHECK_RULES.memoryPercent) items.push(`메모리 사용이 ${CHECK_RULES.memoryPercent}% 이상입니다. 작업을 저장하고 사용 중인 앱을 확인하세요.`);
  if (reading.disk && reading.disk.percent < CHECK_RULES.diskFreePercent) items.push(`디스크 여유가 ${CHECK_RULES.diskFreePercent}% 미만입니다. 지우기 전에 파일을 확인하고 백업하세요.`);
  if (reading.firewall && reading.firewall.off.length) items.push(`꺼진 방화벽 프로필이 있습니다(${reading.firewall.off.join(', ')}). 의도한 설정인지 Windows 보안에서 확인하세요.`);
  if (reading.events && reading.events.error > 0) items.push(`최근 24시간 Windows 오류가 ${reading.events.error}건 있습니다. 이벤트 뷰어의 System·Application에서 내용을 확인하세요.`);
  return items;
}

function svgNode(tag, attributes = {}, text) {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, String(value));
  if (text != null) node.textContent = text;
  return node;
}

// CPU·메모리는 단위(%)가 같아 한 축에 그립니다. 실패한 측정에서는 선을 끊고 값을 이어 만들지 않습니다.
function trendChart(samples, readout) {
  const W = 800, H = 130, left = 44, right = 96, top = 12, bottom = 28;
  const first = samples[0].at, span = Math.max(samples.at(-1).at - first, 1);
  const x = at => left + (at - first) / span * (W - left - right);
  const y = value => top + (100 - value) / 100 * (H - top - bottom);
  const svg = svgNode('svg', { viewBox: `0 0 ${W} ${H}`, width: '100%', role: 'img', tabindex: 0,
    'aria-label': `CPU와 메모리 사용률 추이, 측정 ${samples.length}번. 왼쪽·오른쪽 화살표로 값을 읽을 수 있고 아래 표에도 같은 값이 있습니다.` });
  for (const tick of [0, 50, 100]) {
    svg.append(svgNode('line', { x1: left, x2: W - right, y1: y(tick), y2: y(tick), stroke: '#d9dde3', 'stroke-width': 1 }),
      svgNode('text', { x: left - 6, y: y(tick) + 4, 'text-anchor': 'end', 'font-size': 12, fill: '#5a6472' }, `${tick}%`));
  }
  svg.append(svgNode('text', { x: left, y: H - 8, 'font-size': 12, fill: '#5a6472' }, clockText(first)),
    svgNode('text', { x: W - right, y: H - 8, 'text-anchor': 'end', 'font-size': 12, fill: '#5a6472' }, clockText(samples.at(-1).at)));

  const cross = svgNode('line', { y1: top, y2: H - bottom, stroke: '#5a6472', 'stroke-width': 1, visibility: 'hidden' });
  svg.append(cross);
  const ends = [];
  for (const series of TREND_SERIES) {
    let run = [];
    const flush = () => {
      if (run.length > 1) svg.append(svgNode('polyline', { points: run.join(' '), fill: 'none', stroke: series.color, 'stroke-width': 2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }));
      run = [];
    };
    for (const s of samples) { if (s[series.key] === null) flush(); else run.push(`${x(s.at).toFixed(1)},${y(s[series.key]).toFixed(1)}`); }
    flush();
    for (const s of samples) if (s[series.key] !== null) svg.append(svgNode('circle', { cx: x(s.at).toFixed(1), cy: y(s[series.key]).toFixed(1), r: 4, fill: series.color, stroke: '#ffffff', 'stroke-width': 2 }));
    const last = samples.at(-1)[series.key];
    if (last !== null) ends.push({ label: series.label, at: y(last) + 4 });
  }
  // 두 선의 끝이 가까우면 이름이 겹치지 않게 벌립니다.
  ends.sort((a, b) => a.at - b.at);
  if (ends.length === 2 && ends[1].at - ends[0].at < 16) {
    const middle = Math.min(Math.max((ends[0].at + ends[1].at) / 2, top + 12), H - bottom - 4);
    ends[0].at = middle - 8; ends[1].at = middle + 8;
  }
  for (const end of ends) svg.append(svgNode('text', { x: W - right + 10, y: end.at, 'font-size': 13, fill: '#1c2430' }, end.label));

  let index = samples.length - 1;
  const show = next => {
    index = Math.min(Math.max(next, 0), samples.length - 1);
    const s = samples[index], at = x(s.at);
    cross.setAttribute('x1', at); cross.setAttribute('x2', at); cross.setAttribute('visibility', 'visible');
    readout.textContent = `${clockText(s.at)} · ${TREND_SERIES.map(t => `${t.label} ${s[t.key] === null ? '확인 불가' : percentText(s[t.key])}`).join(' · ')}`;
  };
  svg.addEventListener('pointermove', event => {
    const box = svg.getBoundingClientRect();
    if (!box.width) return;
    const position = (event.clientX - box.left) / box.width * W;
    show(samples.reduce((best, s, i) => (Math.abs(x(s.at) - position) < Math.abs(x(samples[best].at) - position) ? i : best), 0));
  });
  svg.addEventListener('pointerleave', () => cross.setAttribute('visibility', 'hidden'));
  svg.addEventListener('focus', () => show(index));
  svg.addEventListener('blur', () => cross.setAttribute('visibility', 'hidden'));
  svg.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    show(index + (event.key === 'ArrowLeft' ? -1 : 1));
  });
  return svg;
}

// 앱이 학생 칸을 통째로 바꿀 때, 옮긴 부분 안에 있던 초점만 되돌립니다. 사용자가 다른 곳으로 옮긴 초점은 가져오지 않습니다.
function moveKeepingFocus(node, parent) {
  const active = document.activeElement;
  const keep = active && node.contains(active) ? active : null;
  parent.append(node);
  if (keep) queueMicrotask(() => { if (keep.isConnected && (!document.activeElement || document.activeElement === document.body)) keep.focus({ preventScroll: true }); });
}

function createDashboard(api) {
  let reading = null;        // 마지막 측정이 성공했을 때만 값이 있습니다.
  let failure = null;        // { text, at } 마지막 측정이 실패한 이유와 시도한 시각
  let measuring = false;
  let stale = false;
  let autoTimer = null;
  let staleTimer = null;
  let samples = [];
  let eventsInput = { status: 'loading' };

  // 앱은 학생 칸을 자주 통째로 바꿉니다. 대시보드는 한 번만 만들어 옮겨 달고, 바뀐 곳만 고칩니다.
  const root = make('section', { className: 'control-dashboard' });
  root.setAttribute('aria-live', 'off');
  root.setAttribute('aria-labelledby', 'student-dashboard-title');
  const title = make('h3', { text: '관제 대시보드' });
  title.id = 'student-dashboard-title';
  title.tabIndex = -1;       // 「관제 대시보드로 이동」이 초점을 옮길 자리
  const measureButton = make('button', { className: 'btn', text: '내 PC 값 측정' });
  measureButton.type = 'button';
  const auto = make('input');
  auto.type = 'checkbox';
  const autoLabel = make('label', {}, [auto, ' 10초마다 자동 측정(이 탭이 보이는 동안)']);
  const status = make('span', { className: 'muted' });
  status.setAttribute('role', 'status');
  const measuredNote = make('p', { className: 'muted' });
  const failedBox = make('div');

  const cards = STATUS_CARDS.map(card => {
    const value = make('h3');
    const badge = make('span', { className: 'tag' });
    const note = make('p', { className: 'muted' });
    return { spec: card, value, badge, note, node: make('article', { className: 'event' }, [make('h4', {}, [card.title, badge]), value, note]) };
  });
  // 기존 2열 묶음을 겹쳐 넓은 화면에서 카드 네 개를 한 줄로 놓습니다.
  const cardGrid = make('div', { className: 'grid-2' }, [
    make('div', { className: 'grid-2' }, cards.slice(0, 2).map(c => c.node)),
    make('div', { className: 'grid-2' }, cards.slice(2).map(c => c.node)),
  ]);

  const trendLegend = make('span', { className: 'muted' });
  const trend = make('div');
  const readout = make('p', { className: 'muted' });
  const trendRows = make('tbody');
  const trendTable = make('details', {}, [make('summary', { text: '추이 값을 표로 보기' }),
    make('table', {}, [make('thead', {}, [make('tr', {}, ['측정 시각', 'CPU', '메모리'].map(t => make('th', { text: t })))]), trendRows])]);
  const summaryBox = make('div');
  const summaryNote = make('p', { className: 'muted' });
  const clearButton = make('button', { className: 'btn', text: '모은 값 지우고 새로 시작' });
  clearButton.type = 'button';
  const windowsRecords = make('div');
  const pcSettings = make('div');
  const sdpBox = make('div');
  let sdpKey = null;
  let sdpAt = null;
  const checks = make('div');
  const securityRecords = make('div');
  const measuredTag = () => make('span', { className: 'tag tag-student', text: '[실측]' });

  const fold = (text, ...children) => make('details', { className: 'event' }, [make('summary', {}, [text, measuredTag()]), ...children]);

  root.append(
    title,
    make('div', { className: 'row' }, [measureButton, autoLabel, status]), measuredNote, failedBox, cardGrid,
    make('div', { className: 'records' }, [
      make('article', { className: 'event' }, [make('h3', {}, ['CPU·메모리 사용률 추이', measuredTag(), trendLegend]), trend, readout, trendTable]),
      make('div', { className: 'grid-2' }, [
        make('article', { className: 'event' }, [make('h3', {}, ['점검할 항목과 Windows 기록', measuredTag()]), windowsRecords, checks]),
        make('article', { className: 'event' }, [make('h3', { text: 'SDP 서버 연결과 보안 기록' }), sdpBox, securityRecords]),
      ]),
      fold('측정 구간 요약(최저·평균·최고)', summaryBox, summaryNote, clearButton),
      fold('네트워크·방화벽·Windows 기록 상세', pcSettings),
    ]),
  );

  function drawButton() {
    measureButton.textContent = measuring ? '조회 중…' : reading || failure ? '다시 조회' : '내 PC 값 측정';
    if (measuring) measureButton.setAttribute('aria-disabled', 'true'); else measureButton.removeAttribute('aria-disabled');
    cardGrid.setAttribute('aria-busy', String(measuring));
  }

  // 조회하지 못한 항목을 이유별로 묶고 다음에 할 일을 붙입니다.
  function drawFailed() {
    const groups = new Map();
    if (!measuring && (reading || failure)) {
      for (const key of PC_KEYS) {
        if (reading && reading[key]) continue;
        const reason = failure ? failure.text : reading.reasons[key];
        groups.set(reason, [...(groups.get(reason) || []), PC_NAMES[key]]);
      }
    }
    failedBox.replaceChildren(...(groups.size ? [make('div', { className: 'state state-error', state: 'failed-items' }, [
      make('strong', { text: '조회하지 못한 항목' }),
      make('ul', {}, [...groups].map(([reason, names]) => make('li', { text: `${names.join(', ')} · 이유: ${reason} · 다음에 할 일: ${PC_NEXT_STEP[reason] || RETRY_STEP}` }))),
      '예시 값이나 이전 값으로 채우지 않았습니다. 정상으로 판단하지 마세요.'])] : []));
  }

  function drawPcSettings() {
    if (!reading && !failure) { pcSettings.replaceChildren(make('p', { className: 'state state-empty', text: '아직 측정하지 않았습니다. 「내 PC 값 측정」을 누르세요.' })); return; }
    pcSettings.replaceChildren(...PC_SETTINGS.flatMap(item => {
      const v = reading && reading[item.key];
      const at = clockText(reading ? reading.at : failure.at);
      return [make('h4', { text: item.title }),
        make('p', { state: v ? 'measured' : 'unavailable' }, [make('strong', { text: v ? item.value(v) : '확인 불가' }),
          v ? ` · 잰 시각 ${at}${stale ? '(오래됨)' : ''}` : ` · 이유: ${failure ? failure.text : reading.reasons[item.key]} · 시도한 시각 ${at}`]),
        make('p', { className: 'muted', text: item.note })];
    }));
  }

  // PC 측정과 따로 그립니다. 측정이 성공하거나 실패해도 이 칸은 바뀌지 않습니다.
  function drawSdp(input) {
    const info = sdpState(input && typeof input === 'object' ? input : {});
    if (info.key !== sdpKey) { sdpKey = info.key; sdpAt = info.key === 'loading' ? null : Date.now(); }
    sdpBox.replaceChildren(make('p', { className: info.cls, state: info.key }, [make('strong', { text: info.label }), ` · ${info.note}`]),
      make('p', { className: 'muted', text: `${sdpAt ? `확인한 시각 ${clockText(sdpAt)} · ` : ''}내 PC 값을 읽은 것은 SDP 연결이 아닙니다.` }));
  }

  function drawMeasured() {
    for (const card of cards) {
      const v = reading && reading[card.spec.key];
      card.node.dataset.state = v ? (stale ? 'stale' : 'measured') : 'unavailable';
      card.value.textContent = v ? card.spec.value(v) : measuring ? '조회 중' : reading || failure ? '확인 불가' : '측정 전';
      card.badge.textContent = v ? (measuring ? '[실측] 조회 중 · 이전 값' : stale ? '[실측] 오래됨' : '[실측]') : measuring ? '기다리는 중' : '값 없음';
      card.badge.className = v && !stale && !measuring ? 'tag tag-student' : 'tag';
      card.note.textContent = v ? `${card.spec.note(v)} · 잰 시각 ${clockText(reading.at)}`
        : measuring ? '보통 몇 초 걸립니다.'
          : failure ? `이유: ${failure.text} · 시도한 시각 ${clockText(failure.at)}`
            : reading ? `이유: ${reading.reasons[card.spec.key]} · 시도한 시각 ${clockText(reading.at)}` : '「내 PC 값 측정」을 누르세요.';
    }
    const count = reading ? PC_KEYS.filter(key => reading[key]).length : 0;
    const tags = '[실측]은 이 PC에서 잰 값, [예시]는 demo의 설명용 값입니다.';
    measuredNote.textContent = reading
      ? `측정 시각 ${new Date(reading.at).toLocaleString('ko-KR')} · 실측 ${count}/${PC_KEYS.length} · 확인 불가 ${PC_KEYS.length - count}개${stale ? ' · 1분이 지난 값입니다. 「다시 조회」를 누르세요.' : ''} · ${tags}`
      : tags;

    drawButton();
    drawFailed();
    const e = reading && reading.events;
    windowsRecords.replaceChildren(...(reading || failure ? [make('p', {}, [
      e ? `최근 24시간 경고 ${e.warning}건 · 오류 ${e.error}건${e.truncated ? ' (최대 5,000건까지 센 일부 집계)' : ''} · 잰 시각 ${clockText(reading.at)}` : 'Windows 기록 확인 불가',
      make('br'), make('span', { className: 'muted', text: '이 건수는 침해나 공격 탐지 결과가 아닙니다.' })])] : []));
    drawPcSettings();
    checks.replaceChildren();
    if (!reading) {
      checks.append(make('p', { className: 'state state-empty', text: measuring ? '조회 중' : failure ? '점검할 수 없습니다. 위의 「조회하지 못한 항목」을 먼저 확인하세요.' : '아직 측정하지 않았습니다.' }));
      return;
    }
    const items = checkItems(reading, samples);
    checks.append(items.length ? make('ul', {}, items.map(text => make('li', { text })))
      : make('p', { text: '정해 둔 기준에 걸린 관찰이 없습니다. 안전하다는 판정은 아닙니다.' }));
  }

  function drawTrend() {
    const usable = samples.filter(s => s.cpu !== null || s.memory !== null).length;
    trendTable.hidden = !samples.length;
    trendRows.replaceChildren(...samples.slice().reverse().map(s => make('tr', {}, [make('td', { text: clockText(s.at) }),
      ...TREND_SERIES.map(t => make('td', { text: s[t.key] === null ? '확인 불가' : percentText(s[t.key]) }))])));
    if (usable < 2) {
      trendLegend.replaceChildren();
      trend.replaceChildren(make('p', { className: 'state state-empty', text: `추이를 그리려면 두 번 이상 측정해야 합니다(지금 ${usable}번).` }));
      readout.textContent = '이 화면을 열어 둔 동안의 값만 모읍니다. 새로고침하면 지워집니다.';
      return;
    }
    const hadFocus = trend.contains(document.activeElement);
    trendLegend.replaceChildren();
    for (const t of TREND_SERIES) {
      const mark = svgNode('svg', { width: 22, height: 10, 'aria-hidden': 'true' });
      mark.append(svgNode('line', { x1: 0, x2: 18, y1: 5, y2: 5, stroke: t.color, 'stroke-width': 2 }));
      trendLegend.append(mark, `${t.label}  `);
    }
    readout.textContent = `최근 ${samples.length}번 측정(최대 ${TREND_LIMIT}번). 그래프에 마우스를 올리거나 초점을 두고 ←·→를 누르면 그 시각의 값이 나옵니다. 새로고침하면 지워집니다.`;
    const chart = trendChart(samples, readout);
    trend.replaceChildren(chart);
    if (hadFocus) chart.focus({ preventScroll: true });
  }

  function drawSummary() {
    clearButton.hidden = !samples.length;
    const rows = SUMMARY_ROWS.map(row => ({ row, sum: summarize(samples, row) }));
    if (samples.length < 2) {
      summaryBox.replaceChildren(make('p', { className: 'state state-empty', text: `요약하려면 두 번 이상 측정해야 합니다(지금 ${samples.length}번).` }));
      summaryNote.textContent = '';
      return;
    }
    const cell = point => [make('strong', { text: point.text }), make('br'), make('span', { className: 'muted', text: point.sub })];
    const list = rows.map(({ row, sum }) => {
      const skipped = sum.missing ? `읽지 못한 ${sum.missing}번 제외(이유: ${sum.reasons.join(', ')})` : '';
      const body = sum.low ? [['최저', { text: row.format(sum.low.value), sub: clockText(sum.low.at) }],
        ['평균', { text: row.format(sum.average), sub: `${sum.count}번 평균` }],
        ['최고', { text: row.format(sum.high.value), sub: clockText(sum.high.at) }]] : null;
      return make('article', { className: 'event', state: sum.low ? 'measured' : 'unavailable' }, [make('h4', { text: row.label }),
        body ? make('div', { className: 'row' }, body.map(([name, point]) => make('p', {}, [`${name} `, ...cell(point)])))
          : make('p', { text: `확인 불가 · 읽은 값이 ${sum.count}번뿐입니다.` }),
        skipped ? make('p', { className: 'muted', text: skipped }) : null]);
    });
    summaryBox.replaceChildren(make('div', { className: 'grid-2' }, list));
    summaryNote.textContent = `구간 ${clockText(samples[0].at)} ~ ${clockText(samples.at(-1).at)} · 측정 ${samples.length}번(최근 ${TREND_LIMIT}번까지). 잰 순간의 값만 셌으며 측정 사이의 변화는 알 수 없습니다. 정상·위험 판정이 아닙니다.`;
  }

  function drawEvents() {
    const input = eventsInput && typeof eventsInput === 'object' ? eventsInput : {};
    securityRecords.replaceChildren();
    const say = (kind, text) => securityRecords.append(make('p', { className: `state state-${kind}`, text }));
    if (input.status === 'loading') return say('loading', '보안 기록 불러오는 중');
    const noSdp = input.mode === 'disconnected' && input.error && input.error.code === 'ENGINE_NOT_CONNECTED';
    if (noSdp) return say('empty', '보안 기록을 받을 수 없습니다. 기록 0건이라는 뜻이 아닙니다.');
    if (input.status === 'error') return say('error', `보안 기록을 불러오지 못했습니다: ${textOf(input.error && input.error.message, '서버 메시지 없음')} 기록 0건이라는 뜻이 아닙니다. 다음에 할 일: 위쪽 「다시 불러오기」를 누르세요.`);
    if (input.status !== 'ok' || !Array.isArray(input.data)) return say('empty', '보안 기록 확인 불가');
    const source = input.mode === 'demo' ? ['tag tag-demo', '[예시]'] : input.mode === 'connected' ? ['tag', '서버 조회'] : ['tag', '출처 확인 불가'];
    const list = input.data.slice().sort((a, b) => timeOf(b && b.at) - timeOf(a && a.at));
    securityRecords.append(make('p', {}, [`받은 기록 ${list.length}건`, make('span', { className: source[0], text: source[1] })]));
    if (list.length) securityRecords.append(make('ul', {}, list.slice(0, 5).map(e => make('li', { text: `${input.mode === 'demo' ? '[예시] ' : ''}${timeText(e.at)} · ${withCode(KIND_TEXT, e.kind)} · ${textOf(e.summary, '요약 없음')}` }))));
    securityRecords.append(make('p', { className: 'muted', text: '최근 5건까지 보여 줍니다. 근거와 규칙은 「보안 기록」 메뉴에서 확인하세요.' }));
  }

  function schedule() {
    clearTimeout(autoTimer);
    autoTimer = auto.checked ? setTimeout(() => { if (!document.hidden) measure(); }, AUTO_INTERVAL_MS) : null;
  }

  async function measure() {
    if (measuring) return;
    measuring = true;
    clearTimeout(autoTimer);
    clearTimeout(staleTimer);
    // 자동 측정은 10초마다 읽어 주지 않도록, 직접 누른 조회만 진행 상태를 알립니다.
    if (!auto.checked) status.textContent = '조회 중입니다. 보통 몇 초 걸립니다.';
    drawMeasured();
    let result;
    try {
      result = api && typeof api.get === 'function' ? await api.get(PC_PATH) : { ok: false, error: { code: 'NOT_ALLOWED' } };
    } catch {
      result = { ok: false, error: { code: 'UNKNOWN_ERROR' } };
    }
    const now = Date.now();
    reading = result && result.ok === true ? readPcStatus(result.data, now) : null;
    stale = false;
    failure = null;
    if (reading) {
      samples = [...samples, { at: reading.at, reasons: reading.reasons, cpu: reading.cpu ? reading.cpu.percent : null, memory: reading.memory ? reading.memory.percent : null,
        memoryUsed: reading.memory ? reading.memory.used : null, diskFree: reading.disk ? reading.disk.free : null }].slice(-TREND_LIMIT);
      status.textContent = auto.checked ? '10초마다 자동으로 재고 있습니다.' : '조회를 마쳤습니다.';
      staleTimer = setTimeout(() => { stale = true; drawMeasured(); }, PC_MAX_AGE_MS);
    } else {
      const code = result && result.ok === true ? 'CONTRACT_MISMATCH' : safeCode(result && result.error && result.error.code);
      const wasAuto = auto.checked;
      auto.checked = false;
      failure = { at: now, text: TIMEOUT_CODES.has(code) ? '시간 초과' : code === 'NOT_ALLOWED' ? '이 앱 판에서 지원하지 않음' : code === 'CONTRACT_MISMATCH' ? '응답 형식이나 측정 시각을 확인할 수 없음' : '앱 서버 응답 없음' };
      samples = [...samples, { at: now, reasons: Object.fromEntries(PC_KEYS.map(key => [key, failure.text])), cpu: null, memory: null, memoryUsed: null, diskFree: null }].slice(-TREND_LIMIT);
      status.textContent = `조회하지 못했습니다(${code}).${wasAuto ? ' 자동 측정을 껐습니다.' : ''} 아래에서 다음에 할 일을 확인하세요.`;
    }
    measuring = false;
    drawMeasured();
    drawTrend();
    drawSummary();
    schedule();
  }

  measureButton.addEventListener('click', measure);
  // 화면에 모아 둔 추이·요약만 비웁니다. 마지막 측정 카드와 PC 의 파일·설정은 그대로입니다.
  clearButton.addEventListener('click', () => {
    samples = [];
    drawTrend();
    drawSummary();
    status.textContent = '모은 값을 지웠습니다. 다음 측정부터 새 구간입니다.';
    measureButton.focus();
  });
  auto.addEventListener('change', () => {
    if (auto.checked) { status.textContent = '10초마다 자동으로 재고 있습니다.'; measure(); }
    else { clearTimeout(autoTimer); status.textContent = '자동 측정을 껐습니다.'; }
  });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && auto.checked) measure(); });

  drawMeasured();
  drawTrend();
  drawSummary();
  drawEvents();
  return {
    setEvents(input) { eventsInput = input; drawEvents(); },
    setConnection(input) { drawSdp(input); },
    attachTo(parent) { moveKeepingFocus(root, parent); },
    // 화면과 초점을 함께 옮겨, 이어서 Tab 을 누르면 조회 버튼으로 갑니다.
    goTo() { title.scrollIntoView({ block: 'start' }); title.focus({ preventScroll: true }); },
  };
}

export function createStudentView({ api } = {}) {
  const renderStatusView = createStatusRenderer();
  const dashboard = createDashboard(api);
  // 첫 화면의 학생 계정 칸에서 핵심 기능으로 바로 가는 버튼. 계정 표시는 그 아래에 그대로 둔다.
  const jump = make('button', { className: 'btn', text: '관제 대시보드로 이동' });
  jump.type = 'button';
  jump.addEventListener('click', () => dashboard.goTo());
  return {
    // 앱은 다시 불러오기마다 이 칸을 통째로 교체한다. 매번 새 DOM 을 만들어 이전 값을 재사용하지 않는다.
    renderIdentity(input) {
      const root = make('div');
      moveKeepingFocus(jump, root);
      root.append(renderIdentityView(input));
      return root;
    },
    // 요청할 때마다 새 DOM 을 만들어, 앞서 고른 앱의 판정이 남지 않게 한다.
    renderDecision(input) { return renderDecisionView(input); },
    // 새 자료가 올 때마다 새 DOM 을 만들어 이전 목록·필터·상세 선택을 모두 지운다.
    // 대시보드의 최근 보안 기록도 같은 입력으로 바꾼다(따로 조회하지 않음).
    renderEvents(input) { dashboard.setEvents(input); return renderEventsView(input); },
    // 기기·세션·알림·도움정보를 매번 현재 값으로 새로 그린다. 다시 불러와 성공하면 이전 실패 안내는 남지 않는다.
    // 맨 위에 관제 대시보드를 두고, 16단계 상태 화면은 그 아래에 그대로 둔다.
    renderStatus(input) {
      const root = make('div');
      dashboard.setConnection(input);
      dashboard.attachTo(root);
      root.append(renderStatusView(input));
      return root;
    },
    renderVulnerabilities(input) { return renderVulnerabilitiesView(input); },
    // 현재 점검 결과만 그린다. idle 이 다시 오면(계정 재연결 등) 이전 점검 결과는 남지 않는다.
    renderAiConnection(input) { return renderAiConnectionView(input); },
    renderExplanation(input) { return renderExplanationView(input); },
    renderAction(input) { return renderActionView(input); },
  };
}
