import { analyze, derive, exportText, FIELDS } from './engine.js';

const $ = id => document.getElementById(id);
const EXAMPLE = 'Build a modern website for our bakery quickly. Include a menu and an enquiry form. The client will provide the logo and photos. We need it by Friday. It must work on mobile.';
let state = null;
let activeTab = 'findings';
let filter = 'All';
let edited = false;
let pendingAction = null;
let toastTimer;
const editedFields = new Set();
const removedItems = new Set();

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}
function notify(message) {
  $('toast').textContent = message;
  $('toast').hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { $('toast').hidden = true; }, 3000);
}
function count() {
  $('count').textContent = $('request').value.length.toLocaleString() + ' characters';
  $('analyze').disabled = !$('request').value.trim();
  if (state && $('request').value.trim() !== state.source) {
    $('count').textContent += ' · Review changes to update results';
  }
}
function confirmReplace(action) {
  pendingAction = action;
  $('confirmDialog').showModal();
}
function review() {
  const source = $('request').value.trim();
  if (!source) return;
  const apply = () => {
    state = analyze(source);
    edited = false;
    editedFields.clear();
    removedItems.clear();
    activeTab = 'findings';
    filter = 'All';
    $('preview').hidden = true;
    render();
    count();
    notify('Review is ready');
  };
  if (edited) confirmReplace(apply); else apply();
}
function reset(source) {
  const apply = () => {
    $('request').value = source;
    state = null;
    edited = false;
    editedFields.clear();
    removedItems.clear();
    $('preview').hidden = true;
    activeTab = 'findings';
    filter = 'All';
    if (source) {
      state = analyze(source);
    }
    count();
    render();
    if (!source) $('request').focus();
  };
  if (edited || ($('request').value.trim() && !state)) confirmReplace(apply);
  else apply();
}
function markEdited() { edited = true; }
function renderSummary() {
  const box = $('summary');
  box.replaceChildren();
  for (const status of ['Confirmed', 'Unclear', 'Missing']) {
    const stat = el('div', 'stat ' + status.toLowerCase());
    stat.append(el('strong', '', String(state?.findings.filter(f => f.status === status).length || 0)), el('span', '', status));
    box.append(stat);
  }
}
function render() {
  renderSummary();
  $('copy').disabled = !state;
  for (const tab of document.querySelectorAll('[data-tab]')) {
    tab.setAttribute('aria-selected', String(tab.dataset.tab === activeTab));
    tab.tabIndex = tab.dataset.tab === activeTab ? 0 : -1;
  }
  $('content').setAttribute('aria-labelledby', 'tab-' + activeTab);
  $('content').replaceChildren();
  if (!state) {
    $('content').append(el('p', 'empty', 'Paste a request and select Review request to create your first brief.'));
    return;
  }
  ({ findings: renderFindings, brief: renderBrief, checklist: renderChecklist, questions: renderQuestions })[activeTab]();
}
function renderFindings() {
  const content = $('content');
  content.append(el('p', 'content-note', 'Review each finding against the original wording. Change its label if needed.'));
  const filters = el('div', 'filters');
  for (const name of ['All', 'Confirmed', 'Unclear', 'Missing']) {
    const button = el('button', 'filter', name);
    button.type = 'button';
    button.setAttribute('aria-pressed', String(filter === name));
    button.onclick = () => { filter = name; render(); };
    filters.append(button);
  }
  content.append(filters);
  const findings = state.findings.filter(f => filter === 'All' || f.status === filter);
  if (!findings.length) content.append(el('p', 'empty', 'No findings in this category.'));
  for (const finding of findings) {
    const card = el('article', 'finding');
    const top = el('div', 'finding-top');
    top.append(el('span', 'finding-title', finding.label + (finding.phase && finding.phase !== '1' ? ' · Phase ' + finding.phase : '')), el('span', 'badge ' + finding.status.toLowerCase(), finding.status));
    card.append(top);
    if (finding.status === 'Confirmed' && finding.value && finding.value !== finding.quote) {
      card.append(el('p', 'finding-value', 'Draft text: ' + finding.value));
    }
    if (finding.quote) card.append(el('p', 'quote', '“' + finding.quote + '”'));
    if (finding.contextQuote) card.append(el('p', 'finding-note', 'Earlier context: “' + finding.contextQuote + '”'));
    card.append(el('p', 'finding-note', finding.note));
    const actions = el('div', 'finding-actions');
    if (finding.quote) {
      const view = el('button', 'text-button', 'View source');
      view.onclick = () => {
        $('excerpt').textContent = finding.quote;
        $('preview').hidden = false;
        if ($('request').value.trim() === state.source) {
          const offset = $('request').value.indexOf(state.source);
          $('request').focus();
          $('request').setSelectionRange(offset + finding.start, offset + finding.end);
        } else notify('Excerpt shown from the last review');
      };
      actions.append(view);
    }
    const select = el('select');
    select.setAttribute('aria-label', 'Review status for ' + finding.label);
    for (const status of ['Confirmed', 'Unclear', 'Missing']) {
      const option = el('option', '', status);
      option.value = status;
      select.append(option);
    }
    select.value = finding.status;
    select.onchange = () => {
      finding.status = select.value;
      finding.note = 'Label reviewed by you.';
      if (finding.status === 'Confirmed' && !finding.quote) {
        finding.status = 'Missing';
        notify('A missing field needs a source or an edited brief.');
        render();
        return;
      }
      markEdited();
      const next = derive(state.findings);
      for (const field of FIELDS) if (!editedFields.has(field.id)) state.brief[field.id] = next.brief[field.id];
      const previous = new Map(state.checklist.filter(item => item.key).map(item => [item.key, item]));
      const customItems = state.checklist.filter(item => !item.key);
      state.checklist = [...next.checklist.filter(item => !removedItems.has(item.key)).map(item => previous.get(item.key) || item), ...customItems];
      const oldQuestions = new Map(state.questions.filter(q => q.key).map(q => [q.key, q]));
      const customQuestions = state.questions.filter(q => !q.key);
      state.questions = [...next.questions.map(q => oldQuestions.get(q.key) || q), ...customQuestions];
      render();
      notify('Review label updated');
    };
    actions.append(select);
    card.append(actions);
    content.append(card);
  }
}
function renderBrief() {
  const content = $('content');
  content.append(el('p', 'content-note', 'Edit the draft directly. Unresolved fields remain marked To be confirmed.'));
  for (const field of FIELDS) {
    const row = el('div', 'field');
    const label = el('label', '', field.label);
    label.htmlFor = 'field-' + field.id;
    const input = el('textarea');
    input.id = label.htmlFor;
    input.value = state.brief[field.id] || '';
    input.oninput = () => { state.brief[field.id] = input.value; editedFields.add(field.id); markEdited(); };
    row.append(label, input);
    content.append(row);
  }
  const download = el('button', 'secondary', 'Download as text');
  download.onclick = () => {
    const url = URL.createObjectURL(new Blob([exportText(state)], { type: 'text/plain;charset=utf-8' }));
    const link = el('a');
    link.href = url;
    link.download = 'project-brief.txt';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  content.append(download);
}
function renderChecklist() {
  const content = $('content');
  content.append(el('p', 'content-note', 'Confirmed deliverables and features form the starting checklist.'));
  if (!state.checklist.length) content.append(el('p', 'empty', 'No confirmed deliverables yet. Add an item or review the findings.'));
  state.checklist.forEach((item, index) => {
    const row = el('div', 'item-row');
    const check = el('input');
    check.type = 'checkbox';
    check.checked = item.done;
    check.setAttribute('aria-label', 'Complete checklist item ' + (index + 1));
    check.onchange = () => { item.done = check.checked; markEdited(); };
    const input = el('textarea');
    input.value = item.text;
    input.setAttribute('aria-label', 'Checklist item ' + (index + 1));
    input.oninput = () => { item.text = input.value; markEdited(); };
    const remove = el('button', 'text-button', 'Remove');
    remove.onclick = () => { if (item.key) removedItems.add(item.key); state.checklist.splice(index, 1); markEdited(); render(); };
    row.append(check, input, remove);
    content.append(row);
  });
  const add = el('button', 'secondary', '＋ Add item');
  add.onclick = () => { state.checklist.push({ text: 'New deliverable', done: false }); markEdited(); render(); };
  content.append(add);
}
function renderQuestions() {
  const content = $('content');
  content.append(el('p', 'content-note', 'Select and edit the questions to send to the client. Most important clarifications appear first.'));
  if (!state.questions.length) content.append(el('p', 'empty', 'No suggested questions. Review the brief for any remaining decisions.'));
  state.questions.forEach((question, index) => {
    const row = el('div', 'item-row');
    const check = el('input');
    check.type = 'checkbox';
    check.checked = question.selected;
    check.setAttribute('aria-label', 'Include question ' + (index + 1));
    check.onchange = () => { question.selected = check.checked; markEdited(); };
    const input = el('textarea');
    input.value = question.text;
    input.setAttribute('aria-label', 'Question ' + (index + 1));
    input.oninput = () => { question.text = input.value; markEdited(); };
    row.append(check, input);
    content.append(row);
  });
  const add = el('button', 'secondary', '＋ Add question');
  add.onclick = () => { state.questions.push({ text: 'New question', selected: true }); markEdited(); render(); };
  const copy = el('button', 'primary', 'Copy selected questions');
  copy.onclick = () => copyText(state.questions.filter(q => q.selected).map((q, i) => (i + 1) + '. ' + q.text).join('\n'));
  const actions = el('div', 'source-actions');
  actions.append(add, copy);
  content.append(actions);
}
async function copyText(text) {
  if (!text) { notify('Nothing selected to copy'); return; }
  try {
    await navigator.clipboard.writeText(text);
    notify('Copied to clipboard');
  } catch {
    const temp = el('textarea');
    temp.value = text;
    temp.style.position = 'fixed';
    temp.style.opacity = '0';
    document.body.append(temp);
    temp.select();
    const success = document.execCommand('copy');
    temp.remove();
    notify(success ? 'Copied to clipboard' : 'Copy unavailable. Download the text from the Brief tab.');
  }
}
$('request').addEventListener('input', count);
$('analyze').onclick = review;
$('newRequest').onclick = () => reset('');
$('clear').onclick = () => reset('');
$('example').onclick = () => reset(EXAMPLE);
$('copy').onclick = () => { if (state) copyText(exportText(state)); };
$('keep').onclick = () => { pendingAction = null; $('confirmDialog').close(); };
$('replace').onclick = () => {
  const action = pendingAction;
  pendingAction = null;
  $('confirmDialog').close();
  if (action) action();
};
$('confirmDialog').addEventListener('cancel', () => { pendingAction = null; });
for (const tab of document.querySelectorAll('[data-tab]')) {
  tab.onclick = () => { activeTab = tab.dataset.tab; render(); };
  tab.onkeydown = event => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const tabs = [...document.querySelectorAll('[data-tab]')];
    const index = tabs.indexOf(tab);
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : (index + (event.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length;
    activeTab = tabs[next].dataset.tab;
    render();
    tabs[next].focus();
  };
}
reset(EXAMPLE);
