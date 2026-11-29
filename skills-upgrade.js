/* Embed after limitless-ui.js and before boot(); load skills-upgrade.css with HQ's styles. */
(function () {
  'use strict';
  const types = {
    knowledge: { label: 'Knowledge', hint: 'What did you explain or recall? Note what you checked it against.' },
    skill: { label: 'Practice', hint: 'What did you do? Name the method and include an example or artifact.' },
    performance: { label: 'Performance', hint: 'What did you observe? Include the result, unit and conditions when applicable.' }
  };
  const kinds = Object.keys(types);
  const tracks = [
    { key: 'knowledge', label: 'Knowledge', kinds: ['knowledge'], aim: 'Explain or recall an idea and check it against a source.' },
    { key: 'practical', label: 'Practical skills', kinds: ['skill', 'performance'], aim: 'Apply a method and record what happened.' }
  ];
  const profiles = [
    profile('Wisdom', 'Academy', ['Close reading', 'Argument analysis', 'Active recall'], 'Correct answers out of three comparable recall questions; include the topic and time since study.', [
      ['Explain one argument from memory', 'Close the reading, write its conclusion and two premises, then check both against the text.'],
      ['Write a one-paragraph objection', 'Choose one premise, give a counterexample, and revise the argument to address it.'],
      ['Run a three-question recall check', 'Without notes, answer three questions on one topic. Check against your notes and record correct answers out of three.']]),
    profile('Faithfulness', 'Sanctuary', ['Text interpretation', 'Reflection', 'Follow-through'], 'Record whether one chosen application was attempted and what happened, not a rating of faith.', [
      ['Explain a passage in context', 'Summarize a passage in your own words, then check its surrounding paragraphs for a detail you missed.'],
      ['Turn a reflection into an action', 'Write one concrete application from a passage and specify when and where you will attempt it.'],
      ['Review one chosen application', 'Record whether you attempted your chosen application, the situation, and one thing you would change.']]),
    profile('Strength', 'Training', ['Movement technique', 'Workout planning', 'Load tracking'], 'Compare reps and load for the same familiar exercise under similar conditions; note form and effort.', [
      ['Recall the cues for a familiar lift', 'Write two form cues and check them against your training notes or a coach’s guidance.'],
      ['Practice one familiar movement', 'Use a comfortable load and note one form cue you applied; skip any movement that causes pain.'],
      ['Record a comparable training set', 'Use a familiar exercise from your routine and record load, reps and perceived effort. Do not max out for this check.']]),
    profile('Stewardship', 'Treasury', ['Expense review', 'Budget planning', 'Variance tracking'], 'Compare planned and actual spending for one category and a defined period; note unusual expenses.', [
      ['Explain fixed and variable expenses', 'Give one example of each from your own budget, then verify your classification against your statement.'],
      ['Review one spending category', 'Categorize one week of transactions and choose one feasible adjustment.'],
      ['Check a budget against actual spending', 'Pick one category and period. Record planned amount, actual amount and the difference.']]),
    profile('Strategy', 'Trading', ['Scenario analysis', 'Risk definition', 'Decision review'], 'Record checklist adherence across paper scenarios, separately from profits or losses.', [
      ['Explain an invalidation rule', 'Describe what would disprove an example setup and how that differs from your planned risk limit.'],
      ['Write a paper-trade checklist', 'Use a hypothetical setup. Write its entry condition, invalidation and risk limit without placing a trade.'],
      ['Review three paper decisions', 'Replay three hypothetical scenarios. Record how many followed your checklist and where you deviated.']]),
    profile('Discipline', 'Life', ['Task breakdown', 'Focused work', 'Follow-through'], 'Compare completion of predefined steps across similar work blocks; record minutes and interruptions.', [
      ['Define a finish line for one task', 'Write what “done” means and check whether it can be verified without guessing.'],
      ['Complete one uninterrupted work block', 'Set a ten-minute timer, remove one distraction, and attempt the first concrete step on a chosen task.'],
      ['Review a focused work block', 'Record the intended step, whether it was finished, minutes worked and any interruptions.']]),
    profile('Leadership', 'Ministry', ['Active listening', 'Clear delegation', 'Service follow-through'], 'Track agreed actions delivered by their agreed date; note changes in scope without naming others.', [
      ['Explain a listening technique', 'Describe the difference between paraphrasing and giving advice; write an example of each.'],
      ['Confirm one shared next step', 'Ask an open question, paraphrase the answer, then confirm the next action with the other person.'],
      ['Review one service commitment', 'Check whether the agreed action was delivered by its agreed date and record any change in scope.']]),
    profile('Presence', 'Style', ['Context awareness', 'Outfit coordination', 'Preparation'], 'Check whether a planned outfit met specific context, comfort and readiness criteria, not appearance ratings.', [
      ['Explain the needs of one setting', 'List two practical requirements for an upcoming setting and check them against the venue or event guidance.'],
      ['Prepare one outfit from what you own', 'Choose an outfit for a specific setting and check fit, comfort and weather suitability.'],
      ['Review a real preparation', 'After the event, record which of your context, comfort and readiness criteria the outfit met.']]),
    profile('Resilience', 'Recovery', ['Recognizing fatigue', 'Rest planning', 'Restarting work'], 'Record whether you resumed a chosen task after a planned break and how long the restart took.', [
      ['Describe one personal cue to pause', 'Name a cue you have noticed, a recent example, and a low-effort response you can try.'],
      ['Plan a break and restart cue', 'Choose a short restorative break and name the first small task you will attempt when you return.'],
      ['Review a planned restart', 'Write down whether you restarted the chosen task, the elapsed time, and one condition that helped or hindered.']])
  ];
  function profile(label, area, subskills, measure, actions) {
    return { label, area, subskills, measure, actions: Object.fromEntries(kinds.map((kind, i) => [kind, { name: actions[i][0], step: actions[i][1] }])) };
  }
  const byArea = Object.fromEntries(profiles.map(p => [p.area, p]));
  // Practice links are editorial suggestions only, never prerequisites or XP transfers.
  const links = [
    ['Academy', 'Life', 'A focused study block makes room to test recall.'],
    ['Academy', 'Sanctuary', 'Close reading transfers to interpreting a passage in context.'],
    ['Sanctuary', 'Ministry', 'A chosen reflection can inform a specific act of service.'],
    ['Training', 'Recovery', 'A rest plan supports a sustainable training routine.'],
    ['Training', 'Life', 'A written workout plan gives you a specific next action.'],
    ['Treasury', 'Trading', 'Budget limits and hypothetical risk limits both use explicit boundaries.'],
    ['Treasury', 'Style', 'Planning with what you own helps keep spending intentional.'],
    ['Trading', 'Life', 'A written checklist makes it easier to review what you actually did.'],
    ['Life', 'Recovery', 'A clear restart cue lowers friction after a break.'],
    ['Life', 'Ministry', 'A defined finish line helps you follow through on shared commitments.'],
    ['Ministry', 'Style', 'Both involve planning for the practical needs of a setting.']
  ];
  const array = value => Array.isArray(value) ? value : [];
  const object = value => value && typeof value === 'object' && !Array.isArray(value);
  const text = value => typeof value === 'string' ? value.trim() : '';
  const related = area => links.filter(([a, b]) => a === area || b === area).map(([a, b]) => a === area ? b : a);
  const definition = area => Object.hasOwn(byArea, area) ? byArea[area] : null;
  // These indices match the curated actions in knowledge / practice / performance order.
  const suggestedSubskill = {
    Academy: [1, 1, 2], Sanctuary: [0, 1, 2], Training: [0, 0, 2],
    Treasury: [1, 0, 2], Trading: [1, 1, 2], Life: [0, 1, 2],
    Ministry: [0, 0, 2], Style: [0, 1, 2], Recovery: [0, 1, 2]
  };
  function questConnection(task) {
    const p = definition(task?.area);
    if (!p) return null;
    if (Object.hasOwn(task, 'skillConnection')) {
      const link = task.skillConnection;
      return link?.area === p.area && kinds.includes(link.kind) && p.subskills.includes(link.subskill)
        ? { area: p.area, kind: link.kind, subskill: link.subskill } : { area: p.area };
    }
    const kind = kinds.find(k => task.skillPracticeKey === `${p.area}:${k}`);
    return kind ? { area: p.area, kind, subskill: p.subskills[suggestedSubskill[p.area][kinds.indexOf(kind)]] } : { area: p.area };
  }
  function setQuestConnection(task, kind, subskill) {
    const p = definition(task?.area);
    if (!p) return false;
    if (kind === '' && subskill === '') { task.skillConnection = null; return true; }
    if (!kinds.includes(kind) || !p.subskills.includes(subskill)) return false;
    task.skillConnection = { area: p.area, kind, subskill };
    return true;
  }
  const DAY = 86400000;
  function dayTime(day) {
    if (typeof day !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(day)) return NaN;
    const n = Date.parse(day + 'T00:00:00Z');
    return Number.isFinite(n) && new Date(n).toISOString().slice(0, 10) === day ? n : NaN;
  }
  function dated(n) { return new Date(n).toISOString().slice(0, 10); }
  const descending = (a, b) => String(b.day ?? '').localeCompare(String(a.day ?? ''));
  const evidenceFor = (state, area) => array(state?.skillIntelligence?.evidence?.[area]);
  function recordEvidence(state, area, kind, day, note) {
    const clean = text(note);
    if (!object(state) || !definition(area) || !kinds.includes(kind) || !Number.isFinite(dayTime(day)) || !clean || clean.length > 2000) return false;
    if (evidenceFor(state, area).some(r => r?.kind === kind && r.day === day && r.note === clean && r.source === 'self-report')) return false;
    if (!object(state.skillIntelligence)) state.skillIntelligence = {};
    if (!object(state.skillIntelligence.evidence)) state.skillIntelligence.evidence = {};
    const catalog = state.skillIntelligence.evidence;
    if (!Array.isArray(catalog[area])) catalog[area] = [];
    catalog[area].push({ kind, day, note: clean, source: 'self-report' });
    return true;
  }
  function questFor(state, area, kind) {
    return array(state?.tasks).find(t => t?.skillPracticeKey === `${area}:${kind}`);
  }
  function addQuest(state, area, kind, now = Date.now()) {
    if (!definition(area) || !kinds.includes(kind) || !Array.isArray(state?.tasks) || questFor(state, area, kind)) return null;
    const maxId = state.tasks.reduce((max, t) => Number.isSafeInteger(t?.id) ? Math.max(max, t.id) : max, 0);
    const id = Math.max(now, maxId + 1);
    if (!Number.isSafeInteger(id)) return null;
    const t = { id, ...byArea[area].actions[kind], area, xp: 10, done: false, pin: false, skillPracticeKey: `${area}:${kind}` };
    state.tasks.push(t);
    return t;
  }
  function report(state, area, today, xp, level) {
    if (!definition(area)) return null;
    const end = dayTime(today);
    const evidence = evidenceFor(state, area).filter(r => r?.source === 'self-report' && kinds.includes(r.kind) && text(r.note) && dayTime(r.day) <= end).sort(descending);
    const counts = Object.fromEntries(kinds.map(k => [k, new Set(evidence.filter(r => r.kind === k).map(r => r.day)).size]));
    const least = Math.min(...Object.values(counts));
    const stage = least >= 2 ? 'Repeated' : least === 1 ? 'Documented' : 'Baseline';
    const target = least >= 2 ? null : least + 1;
    const weeks = Number.isFinite(end) ? [3, 2, 1, 0].map(offset => {
      const last = end - 7 * offset * DAY;
      const first = last - 6 * DAY;
      const notes = evidence.filter(r => dayTime(r.day) >= first && dayTime(r.day) <= last);
      return { from: dated(first), to: dated(last), total: notes.length, byKind: Object.fromEntries(kinds.map(k => [k, notes.filter(r => r.kind === k).length])) };
    }) : [];
    const practice = array(state?.activityLog).filter(r => r?.area === area && text(r.note)).map(r => ({ source: 'Activity log', day: r.day, title: r.id, note: r.note }));
    const taskNames = new Map(array(state?.tasks).filter(Boolean).map(t => [String(t.id), t.name]));
    const mission = state?.limitless?.evidence;
    if (object(mission)) for (const [id, r] of Object.entries(mission)) {
      if (r?.area === area && text(r.note)) practice.push({ source: 'Mission evidence', day: r.day, title: taskNames.get(id) || 'Mission reflection', note: r.note });
    }
    const measurements = array(state?.stats?.[area]).filter(r => r && text(r.name)).map(r => ({ source: 'Manual measurement', day: r.date, title: r.name, note: r.value }));
    const roadmap = tracks.map(t => ({ ...t, step: Math.min(2, ...t.kinds.map(k => counts[k])) }));
    return { xp, level, nextXP: (level - 1) * 100, stage, target, counts, roadmap, evidence, weeks, practice: practice.sort(descending), measurements: measurements.reverse() };
  }

  if (typeof module === 'object' && module.exports) {
    module.exports = { profiles, related, recordEvidence, addQuest, report, questConnection, setQuestConnection };
    return;
  }

  let selected = profiles[0].area;
  const connectionLabel = link => `${byArea[link.area].label}${link.kind ? ` · ${types[link.kind].label} · ${link.subskill}` : ' · No subskill linked'}`;
  const previousTask = task;
  task = function (t) {
    const markup = previousTask.apply(this, arguments);
    const link = questConnection(t);
    if (tab !== 'Quests' || !link || !Number.isSafeInteger(t.id)) return markup;
    const p = byArea[link.area];
    return `<div class="si-quest-row" data-si-task="${t.id}">${markup}
      <details class="si-quest-link"><summary><span>${h(connectionLabel(link))}</span><span class="si-visually-hidden"> for ${h(t.name)}</span></summary>
      <form class="si-quest-form"><label>Connection<select name="connection"><option value="">Attribute only</option>${tracks.map(track => `<optgroup label="${track.label}">${track.kinds.map(k => p.subskills.map((sub, i) => `<option value="${k}:${i}"${link.kind === k && link.subskill === sub ? ' selected' : ''}>${types[k].label} · ${h(sub)}</option>`).join('')).join('')}</optgroup>`).join('')}</select></label>
      <button type="submit">Save connection</button><button type="button" data-si-roadmap>Open ${p.label} roadmap</button></form><p class="si-quest-feedback" role="status"></p></details></div>`;
  };
  const previousRender = render;
  render = function () {
    previousRender.apply(this, arguments);
    const main = document.getElementById('main');
    if (!main) return;
    if (tab === 'Quests') {
      const tasks = new Map(s.tasks.map(t => [String(t.id), t]));
      for (const row of main.querySelectorAll('[data-si-task]')) {
        const t = tasks.get(row.dataset.siTask);
        if (!t) continue;
        const form = row.querySelector('.si-quest-form');
        form.addEventListener('submit', event => {
          event.preventDefault();
          const [kind, index] = form.elements.connection.value.split(':');
          const subskill = kind ? definition(t.area)?.subskills[index] : '';
          const feedback = row.querySelector('.si-quest-feedback');
          if (!setQuestConnection(t, kind, subskill)) {
            feedback.textContent = 'Choose a valid connection for this area.';
            return;
          }
          save();
          row.querySelector('summary span').textContent = connectionLabel(questConnection(t));
          feedback.textContent = 'Connection saved. No XP or evidence added.';
        });
        row.querySelector('[data-si-roadmap]').addEventListener('click', () => {
          selected = t.area;
          go('Stats');
          document.getElementById('si-roadmap-heading')?.focus();
        });
      }
    }
    if (tab === 'Stats') {
      main.insertAdjacentHTML('afterbegin', '<section id="skill-intelligence" class="panel si-panel" aria-labelledby="si-heading"></section>');
      draw(main.firstElementChild);
    }
    if (tab === 'Character') {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = 'Explore skill intelligence';
      button.className = 'si-character-link';
      button.addEventListener('click', () => { go('Stats'); document.getElementById('si-heading')?.focus(); });
      (main.firstElementChild || main).append(button);
    }
  };

  const h = value => esc(String(value ?? ''));
  const mapOrder = ['Sanctuary', 'Academy', 'Trading', 'Ministry', 'Life', 'Treasury', 'Style', 'Recovery', 'Training'];
  const coord = area => { const i = mapOrder.indexOf(area); return [i % 3 * 100 + 50, Math.floor(i / 3) * 100 + 50]; };
  function mapMarkup() {
    const connected = related(selected);
    const lines = links.map(([a, b]) => {
      const [x1, y1] = coord(a), [x2, y2] = coord(b);
      return `<line${a === selected || b === selected ? ' class="si-map-active"' : ''} x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
    });
    return `<div class="si-map" role="group" aria-label="Attribute relationships"><svg viewBox="0 0 300 300" preserveAspectRatio="none" aria-hidden="true" focusable="false">${lines.join('')}</svg>${mapOrder.map(area => `<button type="button" data-si-area="${area}" aria-controls="si-profile" aria-pressed="${area === selected}"${connected.includes(area) ? ' class="si-related"' : ''}>${byArea[area].label}<small>${area}</small></button>`).join('')}</div>`;
  }
  function history(items, empty) {
    return items.length ? `<ul class="si-history">${items.map(r => `<li><strong>${h(r.title)}</strong><small>${h(r.source)}${r.day ? ' · ' + h(r.day) : ''}</small><p>${h(r.note)}</p></li>`).join('')}</ul>` : `<p>${empty}</p>`;
  }
  function openQuest(id) {
    go('Quests');
    if (Number.isSafeInteger(id)) document.querySelector(`[data-si-task="${id}"] summary`)?.focus();
  }
  function roadmapMarkup(r, p) {
    const stages = ['Baseline', 'Documented', 'Repeated'];
    const connected = array(s.tasks).map(task => ({ task, link: questConnection(task) })).filter(({ task, link }) => link?.area === p.area && Number.isSafeInteger(task.id));
    const questItems = entries => `<ul class="si-linked-quests">${entries.map(({ task, link }) => `<li><button type="button" data-si-open-quest="${task.id}">${h(task.name)}</button> <small>${link.kind ? `${types[link.kind].label} · ${h(link.subskill)} · ` : ''}${task.done ? 'Completed' : 'Open'}</small></li>`).join('')}</ul>`;
    const unlinked = connected.filter(({ link }) => !link.kind);
    return `<section class="si-roadmap" aria-labelledby="si-roadmap-heading"><h4 id="si-roadmap-heading" tabindex="-1">${p.label} skill roadmap</h4>
      <p>Log checks on one date, then repeat on a second date. Quest completion and XP do not advance the roadmap.</p>
      <div class="si-tracks">${r.roadmap.map(t => {
        const quests = connected.filter(({ link }) => t.kinds.includes(link.kind));
        return `<section class="si-track" aria-labelledby="si-track-${t.key}"><h5 id="si-track-${t.key}">${t.label}</h5><p>${t.aim}</p>
        <ol class="si-stages">${stages.map((label, i) => `<li${i === t.step ? ' aria-current="step"' : ''}>${label}<small>${i < t.step ? 'Reached' : i === t.step ? 'Current' : 'Ahead'}</small></li>`).join('')}</ol>
        <ul class="si-track-counts">${t.kinds.map(k => `<li>${types[k].label}: ${r.counts[k]} ${r.counts[k] === 1 ? 'date' : 'dates'}${t.step < 2 && r.counts[k] < t.step + 1 ? ` · ${t.step + 1 - r.counts[k]} to go` : ''}</li>`).join('')}</ul>
        <h6>Linked quests</h6>${quests.length ? questItems(quests) : '<p>Add a recommendation below or link a quest from Quests.</p>'}</section>`;
      }).join('')}</div>
      ${unlinked.length ? `<details class="si-area-quests"><summary>Area quests without a subskill (${unlinked.length})</summary>${questItems(unlinked)}</details>` : ''}</section>`;
  }
  function draw(root, focus, message = '', formKind) {
    const p = byArea[selected], xp = areaXP(selected);
    const today = dayKey(), r = report(s, selected, today, xp, statLevel(xp));
    const priority = [...kinds].sort((a, b) => r.counts[a] - r.counts[b]);
    const activeKind = formKind || priority[0];
    const evidenceHint = kind => `${types[kind].hint} Suggested check: ${p.actions[kind].name}.`;
    const practice = r.practice.map(v => v.source === 'Activity log' ? { ...v, title: (typeof activities !== 'undefined' && activities.find(a => a.id === v.title)?.name) || 'Logged activity' } : v);
    root.innerHTML = `<h2 id="si-heading" tabindex="-1">Skill intelligence</h2>
      <p class="si-intro">Select an attribute to see what to practice, how to check it, and which other areas it supports.</p>
      <div class="si-layout"><aside class="si-network"><h3>Relationship map</h3>${mapMarkup()}
      <p>Bright lines show how the selected attribute connects to others. Connections are suggestions, not unlocks.</p>
      <details class="si-map-notes"><summary>${p.label}: why these skills connect</summary><ul>${links.filter(([a, b]) => a === selected || b === selected).map(([a, b, why]) => {
        const area = a === selected ? b : a;
        return `<li><button type="button" data-si-area="${area}" aria-controls="si-profile">${byArea[area].label}</button> ${why}</li>`;
      }).join('')}</ul></details></aside>
      <div id="si-profile" class="si-profile">
      <div class="si-profile-head"><div><h3>${p.label}</h3><p>${p.area} · ${p.subskills.join(' · ')}</p></div><p class="si-level">Level ${h(r.level)} <small>${h(r.xp)} XP</small></p></div>
      <p class="si-xp">Next game level: ${h(r.nextXP)} area XP (${h(r.nextXP - r.xp)} to go). Game XP is not a measure of ability.</p>
      <div class="si-roadmap-slot">${roadmapMarkup(r, p)}</div>
      <div class="si-block">
      <h4>Evidence milestones</h4><p><strong>Current: ${r.stage}.</strong> ${r.stage === 'Baseline' ? 'Not every evidence type has a dated check yet.' : r.stage === 'Documented' ? 'Every evidence type has at least one dated check.' : 'Every evidence type has checks on at least two dates.'}</p>
      <p>${r.target ? `<strong>Next: ${r.target === 1 ? 'Documented' : 'Repeated'}.</strong> Log each type on ${r.target === 1 ? 'at least one date' : 'two distinct dates'}.` : 'Both milestones recorded. Repeat comparable checks to review changes over time.'}</p>
      <p><strong>What to measure:</strong> ${p.measure}</p></div>
      <section class="si-block" aria-labelledby="si-practice-heading"><h4 id="si-practice-heading">Quest recommendations</h4>${tracks.map(t => `<h5>${t.label}</h5><ul class="si-actions">${t.kinds.map(k => {
        const action = p.actions[k], task = questFor(s, selected, k);
        return `<li><div><small>${types[k].label} · ${p.subskills[suggestedSubskill[p.area][kinds.indexOf(k)]]}</small><strong>${action.name}</strong><p>${action.step}</p></div><button type="button" data-si-quest="${k}" aria-label="${task ? 'Open Quests for' : 'Add quest:'} ${action.name}">${task ? (task.done ? 'Completed · Quests' : 'In Quests') : 'Add quest'}</button></li>`;
      }).join('')}</ul>`).join('')}<p class="si-status si-quest-status" role="status" aria-atomic="true"></p></section>
      <section class="si-block" aria-labelledby="si-log-heading"><h4 id="si-log-heading">Log a check</h4><p>Self-reported notes document a check, not mastery. Saving one does not award XP.</p>
      <form class="si-form"><div class="si-fields"><label>Evidence type<select name="kind">${tracks.map(t => `<optgroup label="${t.label}">${t.kinds.map(k => `<option value="${k}"${k === activeKind ? ' selected' : ''}>${types[k].label}</option>`).join('')}</optgroup>`).join('')}</select></label><label>Date<input type="date" name="day" value="${h(today)}" max="${h(today)}" required></label></div>
      <label>What did the check show?<textarea name="note" required maxlength="2000" aria-describedby="si-hint"></textarea></label><p id="si-hint">${evidenceHint(activeKind)}</p><button type="submit">Save evidence</button></form>
      <p class="si-status si-evidence-status" role="status" aria-atomic="true"></p></section>
      </div></div>
      <div class="si-block si-records"><h3>Evidence over time: ${p.label}</h3>
      <table class="si-weeks"><caption>Self-reported checks in four 7-day periods</caption><thead><tr><th scope="col">Week ending</th>${kinds.map(k => `<th scope="col">${types[k].label}</th>`).join('')}</tr></thead><tbody>${r.weeks.map(w => `<tr><th scope="row"><time datetime="${w.to}">${w.to}</time></th>${kinds.map(k => `<td>${w.byKind[k]}</td>`).join('')}</tr>`).join('')}</tbody></table>
      <details><summary>Assessment notes (${r.evidence.length})</summary>${history(r.evidence.map(e => ({ ...e, source: 'Self-reported check', title: types[e.kind].label })), 'No checks logged for this attribute yet.')}</details>
      <details><summary>Practice context (${practice.length})</summary>${history(practice, 'No activity or mission notes for this attribute yet.')}</details>
      <details><summary>Manual measurements (${r.measurements.length})</summary>${history(r.measurements, 'No measurements logged for this area yet.')}</details></div>`;
    const questStatus = root.querySelector('.si-quest-status');
    const roadmap = root.querySelector('.si-roadmap-slot');
    roadmap.addEventListener('click', event => {
      const id = event.target.closest('[data-si-open-quest]')?.dataset.siOpenQuest;
      if (id) openQuest(Number(id));
    });
    const evidenceStatus = root.querySelector('.si-evidence-status');
    if (message) evidenceStatus.textContent = message;
    for (const b of root.querySelectorAll('[data-si-area]')) b.addEventListener('click', () => {
      if (selected === b.dataset.siArea) return;
      selected = b.dataset.siArea;
      draw(root, `.si-map [data-si-area="${selected}"]`);
    });
    for (const b of root.querySelectorAll('[data-si-quest]')) b.addEventListener('click', () => {
      const kind = b.dataset.siQuest;
      const existing = questFor(s, selected, kind);
      if (existing) return openQuest(existing.id);
      if (!addQuest(s, selected, kind)) { questStatus.textContent = 'Could not add this quest. Open Quests and try again.'; return; }
      save();
      // Keep the evidence form and its draft intact when a quest is added.
      const wasOpen = roadmap.querySelector('details')?.open;
      roadmap.innerHTML = roadmapMarkup(r, p);
      if (wasOpen) roadmap.querySelector('details').open = true;
      b.textContent = 'In Quests';
      b.setAttribute('aria-label', `Open Quests for ${p.actions[kind].name}`);
      questStatus.textContent = `${p.actions[kind].name} added to Quests. XP is earned only on completion.`;
    });
    const form = root.querySelector('.si-form');
    const fields = form.elements;
    fields.kind.addEventListener('change', () => { root.querySelector('#si-hint').textContent = evidenceHint(fields.kind.value); });
    form.addEventListener('submit', event => {
      event.preventDefault();
      const { kind, day, note } = fields;
      if (!text(note.value)) { evidenceStatus.textContent = 'Write what the check showed before saving.'; note.focus(); return; }
      if (day.value > dayKey() || !recordEvidence(s, selected, kind.value, day.value, note.value)) {
        evidenceStatus.textContent = 'Evidence was not saved. Check the date and note; identical entries are not saved twice.';
        note.focus();
        return;
      }
      save();
      const showNotes = root.querySelector('.si-records details').open;
      draw(root, '.si-form [type="submit"]', `${types[kind.value].label} evidence recorded. No XP added.`, kind.value);
      root.querySelector('.si-records details').open = showNotes;
    });
    if (focus) root.querySelector(focus)?.focus({ preventScroll: true });
  }
})();
