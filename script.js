const nav = document.querySelector('#siteNav');
const menu = document.querySelector('.menu');
if (menu && nav) {
  menu.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
  });
  nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    nav.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); menu.setAttribute('aria-label', '메뉴 열기');
  }));
}

document.querySelectorAll('.expand').forEach(button => button.addEventListener('click', () => {
  const panel = button.nextElementSibling;
  const open = panel.classList.toggle('open');
  button.setAttribute('aria-expanded', String(open));
  button.textContent = open ? '질문 닫기 －' : '생각해 볼 질문 ＋';
}));

const principles = [
  ['자율성','개인의 자유로운 선택과 자기결정권을 보장해야 합니다.','당사자는 기술의 목적과 위험을 이해하고 자발적으로 동의했나요?'],
  ['안전성과 비해악','예상 가능한 위험을 예방하고 신체적·정신적 피해를 최소화해야 합니다.','위험을 충분히 검토하고 부작용에 대응할 방법이 마련되어 있나요?'],
  ['정의와 평등','기술의 혜택과 위험이 공정하게 분배되도록 살펴야 합니다.','기술 접근성이나 사용 여부에 따라 차별과 불이익이 발생하지 않나요?'],
  ['프라이버시와 정보 자기결정권','민감정보의 수집과 이용에서 개인의 권리가 보장되어야 합니다.','정보 수집과 활용 범위를 당사자가 알고 통제할 수 있나요?'],
  ['책임성과 투명성','기술의 결과에 대한 책임 주체와 관리 체계가 명확해야 합니다.','문제가 발생했을 때 책임 소재와 구제 절차가 명확한가요?'],
  ['공익성과 사회적 영향','개인을 넘어 사회와 공동체에 미치는 영향을 고려해야 합니다.','기술의 활용이 사회에 가져올 장기적인 이익과 부담은 무엇인가요?']
];
document.querySelectorAll('.principle').forEach(button => button.addEventListener('click', () => {
  document.querySelectorAll('.principle').forEach(item => { item.classList.remove('active'); item.setAttribute('aria-pressed','false'); });
  button.classList.add('active'); button.setAttribute('aria-pressed','true');
  const p = principles[Number(button.dataset.i)];
  document.querySelector('#p-title').textContent = p[0];
  document.querySelector('#p-desc').textContent = p[1];
  document.querySelector('#p-question').textContent = p[2];
}));

document.querySelectorAll('.guide-step').forEach(button => button.addEventListener('click', () => {
  document.querySelectorAll('.guide-step').forEach(item => item.classList.remove('active'));
  button.classList.add('active');
}));

// 기존 브로슈어 오프닝의 좌우 패널 회전 순서와 애니메이션 타이밍 유지
(() => {
  const intro = document.getElementById('brochureIntro');
  if (!intro) return;
  const key = 'hatBrochureIntroSeen';
  const forceReplay = true; // 필요 시 false로 바꾸면 최초 방문 때만 표시
  let seen = false;
  try { seen = localStorage.getItem(key) === 'yes'; } catch (error) { /* private mode */ }
  if (seen && !forceReplay) { intro.remove(); return; }
  const closeIntro = () => {
    if (!intro.isConnected || intro.classList.contains('is-leaving')) return;
    intro.classList.add('is-leaving');
    try { localStorage.setItem(key, 'yes'); } catch (error) { /* private mode */ }
    window.setTimeout(() => intro.remove(), 800);
  };
  document.getElementById('skipIntro')?.addEventListener('click', closeIntro);
  window.setTimeout(closeIntro, 3900);
})();

// H.A.T. ETHICAL THINKING: 응답은 브라우저 안에서만 처리하며 서버로 전송하지 않습니다.
(() => {
  const app = document.getElementById('thinkingApp');
  if (!app) return;
  const panels = [...app.querySelectorAll('.thinking-step')];
  const headings = ['STEP 1. ETHICAL ISSUE','STEP 2. STAKEHOLDERS','STEP 3. ETHICAL PRINCIPLES','STEP 4. MY DECISION','STEP 5. MY ETHICAL THOUGHTS'];
  const progress = document.getElementById('progressBar');
  const count = document.getElementById('progressCount');
  const heading = document.getElementById('stepHeading');
  const prev = document.getElementById('prevStep');
  const next = document.getElementById('nextStep');
  const result = document.getElementById('thinkingResult');
  const resultContent = document.getElementById('resultContent');
  let current = 0;
  const checked = selector => [...app.querySelectorAll(selector + ':checked')].map(el => el.value);
  const value = id => document.getElementById(id)?.value.trim() || '';
  const selectedCase = () => app.querySelector('input[name="thinkingCase"]:checked')?.value || 'bci';
  const caseTitle = () => selectedCase() === 'bci' ? 'BCI 기술 활용 사례' : '배아 유전자 편집 사례';
  const caseText = () => selectedCase() === 'bci'
    ? '기업이 직원에게 BCI 사용을 제안하고, 기술 사용 여부가 업무 평가와 보상에 반영될 수 있는 상황'
    : '유전 질환 예방을 목적으로 배아 유전자 편집을 검토하며 안전성·미래 세대의 동의·접근성 문제를 함께 고려해야 하는 상황';
  const render = () => {
    panels.forEach((panel,index) => panel.classList.toggle('active', index === current));
    heading.textContent = headings[current]; count.textContent = `${String(current+1).padStart(2,'0')} / 05`;
    progress.style.width = `${(current+1)*20}%`;
    prev.disabled = current === 0; next.textContent = current === panels.length-1 ? '나의 판단 정리' : '다음 단계';
    result.hidden = true; app.querySelector('.step-panels').hidden = false; app.querySelector('.thinking-actions').hidden = false;
  };
  const item = (label, text) => `<div class="result-item"><b>${label}</b><p>${escapeHTML(text || '작성하지 않음')}</p></div>`;
  const escapeHTML = text => String(text).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const collect = () => ({
    '사례': caseTitle() + '\n' + caseText(),
    'STEP 1 · 먼저 떠오른 쟁점': value('issueNote'),
    'STEP 2 · 영향을 받는 사람': checked('.stakeholder-list input') .join(', ') + (value('stakeholderNote') ? '\n추가 의견: ' + value('stakeholderNote') : ''),
    'STEP 3 · 중요하게 생각하는 윤리 원칙': checked('.principle-checks input').join(', ') + (value('principleNote') ? '\n원칙 간 충돌: ' + value('principleNote') : ''),
    'STEP 4 · 나의 판단': (app.querySelector('input[name="decision"]:checked')?.value || '선택하지 않음') + (value('decisionReason') ? '\n이유: ' + value('decisionReason') : ''),
    'STEP 5 · 나의 윤리적 생각': '나의 생각: ' + (value('reflectionThought') || '작성하지 않음') + '\n중요한 원칙: ' + (value('reflectionValue') || '작성하지 않음') + '\n다른 관점과 추가 질문: ' + (value('reflectionChange') || '작성하지 않음')
  });
  const showResult = () => {
    const data = collect();
    resultContent.innerHTML = Object.entries(data).map(([k,v]) => item(k,v)).join('');
    app.querySelector('.step-panels').hidden = true; app.querySelector('.thinking-actions').hidden = true; result.hidden = false;
    result.scrollIntoView({behavior:'smooth',block:'nearest'});
  };
  next.addEventListener('click', () => { if (current < panels.length-1) { current++; render(); } else showResult(); });
  prev.addEventListener('click', () => { if (current > 0) { current--; render(); } });
  document.getElementById('editAnswers').addEventListener('click', () => { current = 0; render(); app.scrollIntoView({behavior:'smooth',block:'start'}); });
  const makeText = () => Object.entries(collect()).map(([k,v]) => `${k}\n${v}`).join('\n\n');
  document.getElementById('copyResult').addEventListener('click', async () => {
    const status = document.getElementById('copyStatus');
    try { await navigator.clipboard.writeText(makeText()); status.textContent = '작성한 결과를 클립보드에 복사했습니다.'; }
    catch (error) { status.textContent = '복사를 지원하지 않는 환경입니다. 인쇄 / PDF 저장 기능을 이용해 주세요.'; }
  });
  document.getElementById('printResult').addEventListener('click', () => window.print());
  render();
})();
