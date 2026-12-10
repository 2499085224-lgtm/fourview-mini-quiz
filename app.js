(function () {
  'use strict';

  // 默认就是极简体验模式；研究者可通过 ?mode=test 或 Streamlit 注入的 INITIAL_MODE 切换为无反馈测验模式
  const params = new URLSearchParams(window.location.search);
  const mode = (params.get('mode') || window.INITIAL_MODE) === 'test' ? 'test' : 'train';

  const state = {
    mode,
    pid: '',
    questions: window.QUIZ_DATA[mode] || [],
    index: 0,
    records: [],
    questionStartTime: 0,
    coverageSim: 'unknown'
  };

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  function personIcon(x, y, fill, stroke = 'none', dash = '', label = '', delayMs = 0) {
    const style = delayMs > 0 ? `style="animation-delay:${delayMs}ms"` : '';
    const textEl = label
      ? `<text x="${x + 8}" y="${y + 16}" text-anchor="middle" font-size="10" font-weight="700" fill="${stroke !== 'none' ? stroke : '#fff'}">${label}</text>`
      : '';
    return `
      <g class="svg-pop" ${style}>
        <circle cx="${x + 8}" cy="${y + 5}" r="4.2" fill="${fill}" stroke="${stroke}" stroke-width="1.4" stroke-dasharray="${dash}"/>
        <path d="M${x + 1.5} ${y + 18.5} C${x + 1.5} ${y + 12}, ${x + 14.5} ${y + 12}, ${x + 14.5} ${y + 18.5} Z"
              fill="${fill}" stroke="${stroke}" stroke-width="1.4" stroke-dasharray="${dash}"/>
        ${textEl}
      </g>
    `;
  }

  function pieSliceSvg(cx, cy, r, percent, color, bg = '#e9e7df') {
    const clamped = Math.max(0, Math.min(100, percent));
    const circumference = 2 * Math.PI * (r / 2);
    const dash = (clamped / 100) * circumference;
    return `
      <circle cx="${cx}" cy="${cy}" r="${r / 2}" fill="none" stroke="${bg}" stroke-width="${r}" />
      <circle cx="${cx}" cy="${cy}" r="${r / 2}" fill="none" stroke="${color}" stroke-width="${r}"
              stroke-dasharray="${dash} ${circumference}"
              transform="rotate(-90 ${cx} ${cy})" />
    `;
  }

  function renderViz(q, revealed) {
    const stage = $('#svg-container');
    const v = q.viz;

    // 1. 分布陷阱：表面两根完全一样的柱子 -> 揭秘后左右分界线（红色警戒区 vs 绿色安全区）鲜明对比
    if (v.kind === 'distribution') {
      if (!revealed) {
        const maxVal = Math.max(...v.groups.map((g) => g.avg)) * 1.3;
        let svg = `<svg viewBox="0 0 560 110">`;
        v.groups.forEach((g, idx) => {
          const y = 14 + idx * 48;
          const w = Math.round((g.avg / maxVal) * 280);
          svg += `
            <text x="6" y="${y + 22}" font-size="15" font-weight="700" fill="#1e2924">${g.name.replace(/\s*\(.*?\)/, '')}</text>
            <rect x="90" y="${y + 3}" width="${w}" height="28" rx="7" fill="#1f5c46" opacity="0.88"/>
            <text x="${102 + w}" y="${y + 23}" font-size="15" font-weight="700" fill="#1f5c46">平均 ${g.avg} ${v.unit}</text>
          `;
        });
        svg += `</svg>`;
        stage.innerHTML = svg;
      } else {
        // 揭秘：极简大对比，直击重点（0人不及格 vs 10人不及格！）
        let svg = `<svg viewBox="0 0 560 150">`;
        v.groups.forEach((g, gIdx) => {
          const y = gIdx === 0 ? 14 : 84;
          const label = g.name.replace(/\s*\(.*?\)/, '');
          const isBad = g.fail > 0;
          const total = g.ok + g.fail;

          // 取一个代表性的低分和高分文案
          const failStack = (g.stacks || []).find((s) => s.fail);
          const okStacks = (g.stacks || []).filter((s) => !s.fail);
          const detailText = isBad && failStack
            ? `${g.fail}人${failStack.val}${v.unit} · ${g.ok}人${okStacks[0]?.val || ''}${v.unit}`
            : `全员都在 ${okStacks[0]?.val || g.avg}~${okStacks[okStacks.length - 1]?.val || g.avg}${v.unit}`;

          const badWord = { '分': '不及格', '分钟': '超时', '次': '未达标' }[v.unit] || '未达标';

          svg += `
            <rect x="6" y="${y}" width="548" height="58" rx="12" fill="${isBad ? '#fdf2f2' : '#f2faf5'}" stroke="${isBad ? '#f5c6cb' : '#c3e6cb'}"/>
            <text x="20" y="${y + 26}" font-size="16" font-weight="800" fill="#1e2924">${label}</text>
            <text x="20" y="${y + 45}" font-size="12" fill="#5c6862">${detailText}</text>
          `;

          // 中间：1排共20个小圆点/小人（红的在前，绿的在后，一眼看出占比）
          for (let i = 0; i < total; i++) {
            const col = i % 10;
            const row = Math.floor(i / 10);
            const isFailDot = i < g.fail;
            const color = isFailDot ? '#c0392b' : '#1d8348';
            svg += `<circle class="svg-pop" style="animation-delay:${i * 15}ms" cx="${195 + col * 18}" cy="${y + 20 + row * 18}" r="6" fill="${color}"/>`;
          }

          // 右侧：超大号核心结论数字
          svg += `
            <text x="538" y="${y + 35}" text-anchor="end" font-size="19" font-weight="900" fill="${isBad ? '#c0392b' : '#1d8348'}">
              ${isBad ? `${g.fail}人${badWord}！` : `0人${badWord}`}
            </text>
          `;
        });
        svg += `</svg>`;
        stage.innerHTML = svg;
      }
      return;
    }

    // 2. 覆盖/漏统计陷阱：表面饼图 -> 揭秘后两行极简大卡片对比（如果剩下的人全拉了，实际只有60分！）
    if (v.kind === 'coverage') {
      if (!revealed) {
        const isTwo = v.groups.length === 2 && !v.groups[0].scoreLabel?.includes('分');
        let svg = `<svg viewBox="0 0 560 115">`;
        if (q.id === 'T2' || q.id === 'T10') {
          const g = v.groups[1];
          const pct = q.id === 'T2' ? 90 : 80;
          const labelText = q.id === 'T2' ? '已批改 20 份：平均 90 分' : '一班已批 20 份：均分 24 分';
          const warnText = q.id === 'T2' ? '另有 10 份未导出（成绩未知）' : '另有 10 份未改（二班全改完 22 分）';
          svg += pieSliceSvg(135, 56, 36, pct, '#1f5c46');
          svg += `
            <text x="135" y="61" text-anchor="middle" font-size="13" font-weight="700" fill="#1e2924">${q.id === 'T2' ? '90分' : '24分'}</text>
            <text x="190" y="48" font-size="15" font-weight="700" fill="#1e2924">${labelText}</text>
            <text x="190" y="72" font-size="13" font-weight="700" fill="#d48806">${warnText}</text>
          `;
        } else {
          v.groups.forEach((g, idx) => {
            const cx = idx === 0 ? 105 : 385;
            const totalKnown = g.knownOk + g.knownFail;
            const pct = Math.round((g.knownOk / totalKnown) * 100);
            svg += pieSliceSvg(cx, 56, 36, pct, '#1f5c46');
            svg += `
              <text x="${cx}" y="61" text-anchor="middle" font-size="13" font-weight="700" fill="#1e2924">${pct}%</text>
              <text x="${cx + 48}" y="48" font-size="15" font-weight="700" fill="#1e2924">${g.name.replace(/\s*\(.*?\)/, '')}</text>
              <text x="${cx + 48}" y="72" font-size="13" font-weight="700" fill="${g.unknown > 0 ? '#d48806' : '#5c6862'}">
                ${g.unknown > 0 ? `另有 ${g.unknown} 人未知` : '全员已核实'}
              </text>
            `;
          });
        }
        svg += `</svg>`;
        stage.innerHTML = svg;
      } else {
        let svg = `<svg viewBox="0 0 560 150">`;
        v.groups.forEach((g, gIdx) => {
          const y = gIdx === 0 ? 14 : 84;
          const isWarn = g.isWarn;
          const total = g.knownOk + g.knownFail + g.unknown;

          svg += `
            <rect x="6" y="${y}" width="548" height="58" rx="12" fill="${isWarn ? '#fdf2f2' : '#f2faf5'}" stroke="${isWarn ? '#f5c6cb' : '#c3e6cb'}"/>
            <text x="20" y="${y + 26}" font-size="15" font-weight="800" fill="#1e2924">${g.name}</text>
            <text x="20" y="${y + 45}" font-size="12" fill="#5c6862">${g.note}</text>
          `;

          // 中间小圆点：绿色=已知达标，灰色=已知未达标，红色=假设拉胯的未知人数
          const cols = total > 20 ? 15 : 10;
          const spacing = total > 20 ? 13 : 16;
          for (let i = 0; i < total; i++) {
            const col = i % cols;
            const row = Math.floor(i / cols);
            let color = '#1d8348';
            if (i >= g.knownOk && i < g.knownOk + g.knownFail) color = '#95a5a6';
            else if (i >= g.knownOk + g.knownFail) color = '#c0392b';
            svg += `<circle class="svg-pop" style="animation-delay:${i * 12}ms" cx="${210 + col * spacing}" cy="${y + 20 + row * 18}" r="5" fill="${color}"/>`;
          }

          svg += `
            <text x="538" y="${y + 36}" text-anchor="end" font-size="18" font-weight="900" fill="${isWarn ? '#c0392b' : '#1d8348'}">
              ${g.scoreLabel}
            </text>
          `;
        });
        svg += `</svg>`;
        stage.innerHTML = svg;
      }
      return;
    }

    // 3. 分组反转 / 无坑对照：同样改成极简两行大卡片，直接写明“谁比谁高”
    if (!revealed) {
      const maxVal = Math.max(...v.groups.map((g) => g.avg)) * 1.3;
      let svg = `<svg viewBox="0 0 560 110">`;
      v.groups.forEach((g, idx) => {
        const y = 14 + idx * 48;
        const w = Math.round((g.avg / maxVal) * 260);
        svg += `
          <text x="6" y="${y + 22}" font-size="15" font-weight="700" fill="#1e2924">${g.name.replace(/\s*\(.*?\)/, '')}</text>
          <rect x="110" y="${y + 3}" width="${w}" height="28" rx="7" fill="#1f5c46" opacity="0.88"/>
          <text x="${122 + w}" y="${y + 23}" font-size="15" font-weight="700" fill="#1f5c46">${g.avg} ${v.unit}</text>
        `;
      });
      svg += `</svg>`;
      stage.innerHTML = svg;
    } else {
      const g0 = v.groups[0];
      const g1 = v.groups[1];
      const name0 = g0.name.replace(/\s*\(.*?\)/, '');
      const name1 = g1.name.replace(/\s*\(.*?\)/, '');
      const isTrap = v.kind === 'subgroup';

      const rows = [
        { label: g0.subgroups[0].label.replace(/\s*\(.*?\)/, ''), a: g0.subgroups[0], b: g1.subgroups[0] },
        { label: g0.subgroups[1].label.replace(/\s*\(.*?\)/, ''), a: g0.subgroups[1], b: g1.subgroups[1] }
      ];

      let svg = `<svg viewBox="0 0 560 150">`;
      rows.forEach((r, idx) => {
        const y = idx === 0 ? 14 : 84;
        const aWins = r.a.avg > r.b.avg;
        const bWins = r.b.avg > r.a.avg;
        const winnerText = aWins ? `${name0}高` : (bWins ? `${name1}高` : '一样高');
        const cmpSymbol = aWins ? '>' : (bWins ? '<' : '=');

        svg += `
          <rect x="6" y="${y}" width="548" height="58" rx="12" fill="${isTrap ? '#fdf2f2' : '#f2faf5'}" stroke="${isTrap ? '#f5c6cb' : '#c3e6cb'}"/>
          <text x="20" y="${y + 26}" font-size="15" font-weight="800" fill="#1e2924">只看【${r.label}】</text>
          <text x="20" y="${y + 45}" font-size="12" fill="#5c6862">${name0} ${r.a.count}人 vs ${name1} ${r.b.count}人</text>

          <text x="360" y="${y + 36}" text-anchor="end" font-size="15" font-weight="700" fill="#1e2924">
            ${name0} ${r.a.avg}${v.unit} ${cmpSymbol} ${name1} ${r.b.avg}${v.unit}
          </text>
          <text x="538" y="${y + 36}" text-anchor="end" font-size="18" font-weight="900" fill="${isTrap ? '#c0392b' : '#1d8348'}">
            ${winnerText}！
          </text>
        `;
      });
      svg += `</svg>`;
      stage.innerHTML = svg;
    }
  }

  function showScreen(id) {
    $('#screen-start').hidden = id !== 'screen-start';
    $('#screen-quiz').hidden = id !== 'screen-quiz';
    $('#screen-summary').hidden = id !== 'screen-summary';
    $('#screen-result').hidden = id !== 'screen-result';
    $('#progress-bar').hidden = id !== 'screen-quiz';
  }

  function renderQuestion() {
    const q = state.questions[state.index];
    state.coverageSim = 'unknown';
    state.questionStartTime = Date.now();

    $('#progress-num').textContent = `${state.index + 1} / ${state.questions.length}`;
    $('#progress-fill').style.width = `${(state.index / state.questions.length) * 100}%`;

    $('#q-text').textContent = q.story;
    $('#q-claim').textContent = q.claim;

    $('#feedback-box').hidden = true;
    $$('.opt-btn').forEach((btn) => {
      btn.disabled = false;
      btn.classList.remove('is-correct', 'is-wrong');
    });

    renderViz(q, false, 'unknown');
  }

  function handleChoice(choice) {
    const q = state.questions[state.index];
    const binaryAnswer = q.answer === 'maintain' ? 'maintain' : 'wrong';
    const isCorrect = choice === binaryAnswer;
    const elapsedSec = Math.round((Date.now() - state.questionStartTime) / 100) / 10;

    state.records.push({
      pid: state.pid,
      mode: state.mode,
      id: q.id,
      type: q.type,
      choice,
      answer: binaryAnswer,
      correct: isCorrect,
      seconds: elapsedSec
    });

    if (state.mode === 'test') {
      nextQuestion();
      return;
    }

    $$('.opt-btn').forEach((btn) => {
      btn.disabled = true;
      if (btn.dataset.choice === binaryAnswer) btn.classList.add('is-correct');
      else if (btn.dataset.choice === choice && !isCorrect) btn.classList.add('is-wrong');
    });

    renderViz(q, true, state.coverageSim);

    const fb = $('#feedback-box');
    fb.hidden = false;
    fb.className = `feedback-box ${isCorrect ? 'ok' : 'bad'}`;
    $('#fb-text').textContent = isCorrect ? q.okMsg : q.hitMsg;
    $('#btn-next').textContent = state.index + 1 >= state.questions.length ? '看结果' : '下一题';
  }

  function nextQuestion() {
    state.index += 1;
    if (state.index >= state.questions.length) {
      if (state.mode === 'train') {
        showScreen('screen-summary');
      } else {
        renderResult();
      }
    } else {
      renderQuestion();
    }
  }

  function renderResult() {
    showScreen('screen-result');
    const total = state.records.length;
    const correct = state.records.filter((r) => r.correct).length;
    const passLine = Math.ceil(total * 0.75);
    $('#result-headline').textContent = `答对 ${correct} / ${total} 题`;
    $('#result-summary').textContent = correct >= passLine
      ? '看数据很稳，没轻易被表面平均分带偏。'
      : '再刷一次，记住刚才的 3 个检查习惯！';
  }

  function sanitizeFilePart(str) {
    return (str || '未命名').replace(/[\\/:*?"<>|\s]+/g, '_');
  }

  function buildCsvContent() {
    const header = ['pid', 'mode', 'id', 'type', 'choice', 'answer', 'correct', 'seconds'];
    const rows = state.records.map((r) => header.map((k) => r[k]).join(','));
    return [header.join(','), ...rows].join('\n');
  }

  function exportCsv() {
    const csv = '\uFEFF' + buildCsvContent();
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const d = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    const stamp = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}_${pad(d.getHours())}${pad(d.getMinutes())}`;
    const a = document.createElement('a');
    a.href = url;
    a.download = `${sanitizeFilePart(state.pid)}_${state.mode}_${stamp}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function copyResultText() {
    const total = state.records.length;
    const correct = state.records.filter((r) => r.correct).length;
    const compact = state.records.map((r) => `${r.id}:${r.choice === 'maintain' ? '对' : '不对'}(${r.correct ? '1' : '0'},${r.seconds}s)`).join(' ');
    const text = `【学情小测】学号/姓名：${state.pid} | 模式：${state.mode} | 得分：${correct}/${total}\n明细：${compact}`;

    const btn = $('#btn-copy');
    const done = () => {
      btn.textContent = '已复制！去微信粘贴发送即可';
      setTimeout(() => {
        btn.textContent = '一键复制结果（发微信）';
      }, 2600);
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(() => fallbackCopy(text, done));
    } else {
      fallbackCopy(text, done);
    }
  }

  function fallbackCopy(text, onDone) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      onDone();
    } catch (e) {
      alert('自动复制受限，请改用“下载 CSV 文件”发送。');
    }
    document.body.removeChild(ta);
  }

  function startQuiz() {
    const pidVal = ($('#input-pid').value || '').trim();
    if (!pidVal) {
      $('#input-err').hidden = false;
      $('#input-pid').focus();
      return;
    }
    $('#input-err').hidden = true;
    state.pid = pidVal;
    state.index = 0;
    state.records = [];
    showScreen('screen-quiz');
    renderQuestion();
  }

  $('#input-pid').addEventListener('input', () => {
    $('#input-err').hidden = true;
  });
  $('#input-pid').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') startQuiz();
  });
  $('#btn-start').addEventListener('click', startQuiz);
  $('#btn-next').addEventListener('click', nextQuestion);
  $('#btn-to-result').addEventListener('click', renderResult);
  $('#btn-restart').addEventListener('click', () => showScreen('screen-start'));
  $('#btn-copy').addEventListener('click', copyResultText);
  $('#btn-export').addEventListener('click', exportCsv);

  $$('.opt-btn').forEach((btn) => {
    btn.addEventListener('click', () => handleChoice(btn.dataset.choice));
  });
}());
