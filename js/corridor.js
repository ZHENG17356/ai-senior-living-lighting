(() => {
  'use strict';

  const corridor = document.querySelector('#space-corridor');
  if (!corridor) return;

  const viewer = corridor.querySelector('#corridor-viewer');
  const evidence = corridor.querySelector('.corridor-evidence');
  const desktop = window.matchMedia('(min-width: 801px)');
  if (evidence) {
    const syncEvidence = () => { evidence.open = !desktop.matches; };
    syncEvidence();
    desktop.addEventListener('change', syncEvidence);
  }

  viewer.addEventListener('toggle', () => {
    if (viewer.open && desktop.matches && viewer.getBoundingClientRect().bottom > window.innerHeight) {
      viewer.scrollIntoView({ block: 'start' });
    }
  });

  const modes = {
    day: ['DAY / 日中', '自然光を取り込み、壁面の明るさで居室入口と通路の位置を示します。'],
    standby: ['NIGHT STANDBY / 夜間待機', '人がいない間も、足元に控えめな暖色の光を残します。'],
    active: ['NIGHT ACTIVE / 夜間通過', '人の進行に合わせて、足元と手すり沿いの必要な区間を照らします。']
  };
  const modeButtons = [...corridor.querySelectorAll('[data-corridor-mode]')];
  const frames = [...corridor.querySelectorAll('[data-corridor-image]')];
  const corner = corridor.querySelector('[data-corridor-corner]');
  const caption = corridor.querySelector('[data-corridor-caption]');
  const fallback = corridor.querySelector('[data-corridor-fallback]');
  let currentMode = 'day';

  const renderImage = () => {
    const target = frames.find(img => img.dataset.corridorImage === currentMode);
    const ready = target.complete && target.naturalWidth > 0;
    frames.forEach(img => { img.hidden = img !== target || !ready; });
    // Keep pending images non-visible but request the selected state even when it
    // is in a collapsed mobile comparison panel.
    target.loading = 'eager';
    fallback.querySelector('span').textContent =
      target.complete && !ready ? '画像を表示できません' : 'LIGHTING STUDY';
    fallback.setAttribute('aria-hidden', String(ready));
  };

  const setMode = mode => {
    if (!Object.hasOwn(modes, mode)) return;
    currentMode = mode;
    modeButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.corridorMode === mode)));
    [corner.textContent, caption.textContent] = modes[mode];
    renderImage();
  };

  frames.forEach(img => {
    img.addEventListener('load', renderImage);
    img.addEventListener('error', renderImage);
  });
  modeButtons.forEach(button => button.addEventListener('click', () => setMode(button.dataset.corridorMode)));
  setMode('day');

  const walk = corridor.querySelector('#corridor-light-walk');
  const steps = {
    '1': ['01 / 夜間待機 → 入口で検知', '待機中は足元に弱い光を残します。入口で人の接近を検知すると、最初の区間がゆっくり明るくなる想定です。'],
    '2': ['02 / 通過を検知 → 次の区間を点灯', '曲がり角に近づくと、曲がった先を先に照らします。背後の区間はすぐには消さず、移動する人の前後に光を残します。'],
    '3': ['03 / 共用空間へ到着 → 廊下は徐々に減光', '共用空間の入口まで光をつなぎ、通過後は廊下を徐々に待機の明るさへ戻します。']
  };
  const points = [...walk.querySelectorAll('[data-corridor-point]')];
  const courtyard = walk.querySelector('[data-corridor-courtyard]');
  const courtyardPhoto = walk.querySelector('[data-corridor-courtyard-photo]');
  const updateCourtyard = () => {
    courtyard.hidden = walk.dataset.corridorStepCurrent !== '3' || !courtyardPhoto.complete || !courtyardPhoto.naturalWidth;
  };
  courtyardPhoto.addEventListener('load', updateCourtyard);
  courtyardPhoto.addEventListener('error', updateCourtyard);
  const trigger = walk.querySelector('[data-corridor-trigger]');
  const detail = walk.querySelector('[data-corridor-detail]');
  const walkFrames = [...walk.querySelectorAll('[data-walk-frame]')];
  const walkCaption = walk.querySelector('[data-walk-caption]');
  const frameCaptions = { '1': '夜間待機', '2': '夜間通過', '3': '到着時のイメージ（夜間通過と同じCG）' };
  points.forEach(point => point.addEventListener('click', () => {
    const step = point.dataset.corridorPoint;
    walk.dataset.corridorStepCurrent = step;
    if (step === '3' && !courtyardPhoto.hasAttribute('src')) courtyardPhoto.src = courtyardPhoto.dataset.src;
    updateCourtyard();
    points.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.corridorPoint === step)));
    [trigger.textContent, detail.textContent] = steps[step];
    // Advance the synchronized night comparison but keep the visitor in the
    // current scroll position and don't change the mobile before/after tab.
    const mode = step === '1' ? 'standby' : 'active';
    walkFrames.forEach(frame => { frame.hidden = frame.dataset.walkFrame !== mode; });
    walkCaption.textContent = frameCaptions[step];
    setMode(mode);
  }));

  const plan = walk.querySelector('[data-corridor-plan]');
  const download = walk.querySelector('[data-corridor-download]');
  const updatePlan = () => {
    const ready = plan.complete && plan.naturalWidth > 0;
    plan.hidden = !ready;
    download.hidden = !ready;
  };
  plan.addEventListener('load', updatePlan);
  plan.addEventListener('error', updatePlan);
  // Request even while hidden so a lazy image can replace the inline fallback.
  plan.loading = 'eager';
  updatePlan();
})();
