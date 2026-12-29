// Deterministic, evidence-based review. No external services are called.
export const FIELDS = [
  { id: 'deliverables', label: 'Deliverables', pattern: /\b(website|web app|app|application|dashboard|landing page|portal|prototype|report|pages?|site|platform|system|pdf)\b/i, question: 'What should the final deliverables be?' },
  { id: 'features', label: 'Features', pattern: /\b(?:(?:csv|pdf|json|excel|xlsx)\s+(?:export|download|import)|appointment\s+(?:booking|reminders?|calendar)|(?:automatic|automated|email|sms)\s+(?:reminders?|notifications?)|(?:contact|enquiry|inquiry|booking)\s+form|features?|search(?:ing)?|book(?:ing)?|calendar(?:s)?|reminders?|notifications?|schedul(?:e|ing)|upload(?:ing)?|download(?:ing)?|filter(?:ing)?|catalog|menu|export(?:ing)?|track(?:ing)?|edit(?:ing)?|checkout|register)\b/i, question: 'Which features are required for the first version?' },
  { id: 'constraints', label: 'Constraints', pattern: /\b(?:budget|responsive|mobile|desktop|accessible|accessibility|screen readers?|keyboard navigation|only|limit|browsers?|language|framework|hosting|cost)\b|[$€£₹]\s*\d[\d,]*(?:\.\d{2})?|\b\d[\d,]*(?:\.\d{2})?\s*(?:euros?|dollars?|pounds?|rupees?|USD|EUR|GBP|INR)\b/i, question: 'Are there budget, platform or accessibility constraints?' },
  { id: 'deadline', label: 'Timeline', pattern: /\b(deadline|due|launch date|asap|quickly|soon|by\s+(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday|january|february|march|april|may|june|july|august|september|october|november|december|\d)|\d+\s*(?:days?|weeks?|months?))\b/i, question: 'What is the target delivery date and are there milestones?' },
  { id: 'content', label: 'Content and assets', pattern: /\b(content|copy|copywriting|text|images?|photos?|logo|assets?|branding|brand guidelines)\b/i, question: 'Who will supply the text, images and brand assets?' },
  { id: 'responsibilities', label: 'Responsibilities', pattern: /\b(client|designer|developer|team|we|you)\s+(?:will|shall|must|needs? to|is required to|might|could|may|provides?|supplies?|is responsible|to provide)\b|\b(client|designer|developer|team)\s+approves?\b|\bprovided by\b|\bwho\s+(?:will|shall|supplies|provides)\b|\b(?:might|may|could|will|shall)\s+(?:provide|supply|create|write|deliver|approve)\b/i, question: 'Who owns approvals, content and other project tasks?' },
  { id: 'acceptance', label: 'Definition of done', pattern: /\b(acceptance|done when|complete when|sign.off|approved when|success criteria|passes? when)\b/i, question: 'How will the client decide the work is complete?' }
];

const VAGUE = /\b(modern|simple|quickly|asap|soon|nice|beautiful|clean|intuitive|user.friendly|fast|easy|professional|flexible|robust|high.quality|roughly|approximately|as needed)\b/gi;
const NEGATION = /\b(no|not|without|exclude|excluding|don't|do not|won't|optional|out of scope)\b/i;
const UNCERTAIN = /\b(maybe|might|perhaps|possibly|could|unless|if|provided that|subject to|depending on|etc|some|should|would be nice|being considered|under discussion|undecided|unconfirmed|unspecified|tbd|to be confirmed|not decided|may (?:need|change|be|provide|require|include|add|build|have|launch|deliver))\b/i;
const VAGUE_TIME = /\b(asap|quickly|soon|later|roughly|approximately|undecided|unconfirmed|unspecified|tbd|to be confirmed|not decided)\b/i;
const TIME_VALUE = /\b(?:\d{4}-\d{2}-\d{2}|(?:january|february|march|april|may|june|july|august|september|october|november|december)(?:\s+\d{1,2}(?:st|nd|rd|th)?(?:,?\s+\d{4})?|\s+\d{4})?|\d{1,2}\s+(?:january|february|march|april|may|june|july|august|september|october|november|december)(?:\s+\d{4})?|monday|tuesday|wednesday|thursday|friday|saturday|sunday|\d+\s*(?:days?|weeks?|months?))\b/i;
const EXCLUSION = /\b(?:do not|don't|must not|will not)\s+(?:include|add|require|support|build|use|offer)\b|\b(?:exclude|excluding|without|no|not|instead of)\s+(?:(?:a|an|the)\s+)?(?:search|filter|book|appointment|contact|enquiry|inquiry|menu|catalog|upload|download|export|track|edit|checkout|register)\w*/i;
const REMOVAL = /^\s*(?:(?:actually|please|correction)[,\s]+)?(?:remove|drop|omit|replace|swap)\b/i;
const CORRECTION = /\b(?:actually|correction|instead|revised|no longer|again|reinstate|restore)\b/i;
const OPTIONAL = /\b(?:optional|nice to have|if time permits|if possible)\b/i;
const REJECTED_REFERENCE = /\b(?:decided against|ruled out|rejected|no longer need(?:s)?)\s+(?:it|that|this|the feature)\b/i;

const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
const WEEKDAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];

// Compare date components so an omitted year does not contradict a full date.
function dateParts(quote) {
  const values = [...quote.matchAll(new RegExp(TIME_VALUE.source, 'gi'))].map(m => m[0].toLowerCase());
  const text = values.find(value => !WEEKDAYS.includes(value)) || values[0];
  if (!text) return null;
  const iso = text.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (iso) return { year: +iso[1], month: +iso[2], day: +iso[3] };
  const words = text.split(/[\s,]+/).filter(Boolean);
  const monthIndex = words.findIndex(w => MONTHS.includes(w));
  if (monthIndex !== -1) {
    const day = words.find(w => /^\d{1,2}(?:st|nd|rd|th)?$/.test(w));
    const year = words.find(w => /^\d{4}$/.test(w));
    return { month: MONTHS.indexOf(words[monthIndex]) + 1, ...(day ? { day: parseInt(day, 10) } : {}), ...(year ? { year: +year } : {}) };
  }
  if (WEEKDAYS.includes(text)) return { weekday: WEEKDAYS.indexOf(text) };
  const duration = text.match(/^(\d+)\s*(days?|weeks?|months?)$/);
  return duration ? { amount: +duration[1], unit: duration[2].replace(/s$/, '') } : null;
}

function validCalendarDate(quote) {
  const parts = dateParts(quote);
  if (!parts || !('month' in parts)) return true;
  const { year = 2000, month, day = 1 } = parts;
  if (year < 1 || month < 1 || month > 12 || day < 1 || day > 31) return false;
  const date = new Date(0);
  date.setUTCFullYear(year, month - 1, day);
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return false;
  const weekday = quote.toLowerCase().match(/\b(sunday|monday|tuesday|wednesday|thursday|friday|saturday)\b/)?.[1];
  return !weekday || !parts.year || !parts.day || WEEKDAYS.indexOf(weekday) === date.getUTCDay();
}

function datesComparable(a, b) {
  if (!a || !b) return false;
  if ('weekday' in a && b.year && b.month && b.day) return true;
  if ('weekday' in b && a.year && a.month && a.day) return true;
  return Object.keys(a).some(key => key in b);
}

function datesConflict(a, b) {
  if (!a || !b) return false;
  if ('weekday' in a && b.year && b.month && b.day) return a.weekday !== new Date(Date.UTC(b.year, b.month - 1, b.day)).getUTCDay();
  if ('weekday' in b && a.year && a.month && a.day) return datesConflict(b, a);
  const shared = Object.keys(a).filter(key => key in b);
  return !datesComparable(a, b) || shared.some(key => a[key] !== b[key]);
}

function timelineKind(quote) {
  const clean = quote.replace(/^\s*(?:(?:actually|correction|instead|revised|update|updated)[,:\s]+)+/i, '');
  if (/^(?:the |our |project |final )?deadline\b/i.test(clean)) return 'deadline';
  if (/^(?:the |our |project |planned )?launch date\b/i.test(clean)) return 'launch date';
  return null;
}

function datePrecision(parts) {
  return parts ? Object.keys(parts).length : 0;
}

function phaseOf(quote) {
  const match = quote.match(/\b(?:phase|release|version|iteration)\s*(one|two|three|first|second|third|\d+)\b|\b(first|second|third)\s+(?:phase|release|version|iteration)\b/i);
  if (!match) return '1';
  const value = (match[1] || match[2]).toLowerCase();
  return ({ one: '1', first: '1', two: '2', second: '2', three: '3', third: '3' })[value] || value;
}

function segments(text) {
  const parts = [];
  const re = /[^\n;]+?(?:[.!?](?=\s|$)|;|(?=\n|$))/g;
  for (const match of text.matchAll(re)) {
    // Separate independent clauses so uncertainty in one does not taint another.
    const boundary = /,\s*(?=(?:include|add|exclude|excluding|remove|drop|omit|not|do not|don't|use)\b)|(?:,\s*|\s+)(?:but|and|while)\s+(?=(?:(?:the\s+)?(?:client|designer|developer|team|deadline|budget|delivery|launch|users|customers|we)\b|(?:include|add|exclude|provide|remove|drop|omit|might|may|could|will|should|not|do not|don't)\b))|\s+(?=with\s+|excluding\s+|without\s+)/gi;
    let cursor = 0;
    const ranges = [];
    for (const split of match[0].matchAll(boundary)) {
      if (/^\s+$/.test(split[0]) && /^with\s+/i.test(match[0].slice(split.index + split[0].length))
        && !/^\s*(?:(?:actually|please)[,\s]+)?(?:replace|swap)\b/i.test(match[0])) continue;
      if (/^\s*(?:actually|correction|instead|update|revised)\s*$/i.test(match[0].slice(cursor, split.index))) continue;
      ranges.push([cursor, split.index]);
      cursor = split.index + split[0].length;
    }
    ranges.push([cursor, match[0].length]);
    for (const [from, to] of ranges) {
      const raw = match[0].slice(from, to);
      const quote = raw.trim();
      if (!quote) continue;
      const start = match.index + from + raw.indexOf(quote);
      parts.push({ quote, start, end: start + quote.length });
    }
  }
  return parts;
}

// Keep the words following each feature, such as "by product name", while
// separating adjacent features. The full original clause remains the evidence.
function featureParts(quote, pattern) {
  const matches = [...quote.matchAll(new RegExp(pattern.source, 'gi'))];
  return matches.map((match, index) => {
    const start = match.index;
    const tail = quote.slice(start + match[0].length, matches[index + 1]?.index ?? quote.length);
    let detail = tail.split(/[,;.!?]|\s+(?=(?:by|before|on)\s+(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday|\d))/i)[0];
    if (matches[index + 1]) detail = detail.replace(/\s*(?:,?\s*\b(?:and|or|but|with)\s*)$/i, '');
    if (!/^\s*(?:by|for|of|from|to)\s+/i.test(detail)) detail = detail.split(/\s+and\s+/i)[0];
    detail = detail.trim();
    const value = cleanQualifiers((match[0] + (detail ? ' ' + detail : '')).trim());
    const term = match[0].toLowerCase();
    const key = /^(?:appointment booking|booking form|booking|book)$/.test(term) ? 'book'
      : /reminders?$/.test(term) ? 'reminder'
      : /notifications?$/.test(term) ? 'notification'
      : /calendar$/.test(term) ? 'calendar'
      : term.replace(/ing$/, '').replace(/s$/, '');
    return { value, key };
  });
}

function cleanQualifiers(quote) {
  return quote.replace(VAGUE, '').replace(/\s+([,.!?;])/g, '$1').replace(/\s{2,}/g, ' ').trim();
}

// Capture unfamiliar items in explicit feature lists for human review.
// A recognized qualifier such as "by name and SKU" stays with its feature.
function unfamiliarFeatures(quote) {
  const intro = /\b(?:include|includes|including|with)\s+/i.exec(quote);
  if (!intro) return [];
  if (/^with/i.test(intro[0]) && !FIELDS[0].pattern.test(quote.slice(0, intro.index))) return [];
  if (/^including/i.test(intro[0]) && !FIELDS[0].pattern.test(quote.slice(0, intro.index))) return [];
  const list = quote.slice(intro.index + intro[0].length).replace(/[.!?]+$/, '');
  const parts = list.split(/,|\s+(?:and|or)\s+/i);
  const result = [];
  let qualifier = false;
  for (let raw of parts) {
    raw = raw.trim().replace(/^(?:a|an|the)\s+/i, '').replace(/\s+again$/i, '').replace(/\s+(?:in|for)\s+(?:phase|release|version|iteration)\s+\w+$/i, '').trim();
    if (!raw) continue;
    if (FIELDS[1].pattern.test(raw)) {
      qualifier = /\bby\s+/i.test(raw);
      continue;
    }
    if (qualifier && !/,/.test(list)) continue;
    qualifier = false;
    if (/^[\p{L}\p{N}][\p{L}\p{N} -]{2,70}$/u.test(raw)
      && !/\b(?:client|photos?|logo|content|budget|deadline|hosting|cost|must|will|should|not)\b/i.test(raw)) result.push(raw);
  }
  return result;
}

function featureScopeKey(feature, phase) {
  const qualifier = feature.value.match(/\bby\s+(.+?)(?=\s+(?:in|for)\s+(?:phase|release|version|iteration)\b|[.!?]|$)/i);
  return feature.key + (qualifier ? '|by-' + qualifier[1].trim().toLowerCase() : '') + '|phase-' + phase;
}

function deliverableText(quote) {
  // Keep the deliverable description separate from feature instructions.
  for (const match of quote.matchAll(/\s+(?:with|including|that supports|which includes)\s+/gi)) {
    if (FIELDS.find(f => f.id === 'features').pattern.test(quote.slice(match.index + match[0].length))
      || unfamiliarFeatures(quote).length)
      return quote.slice(0, match.index).trim();
  }
  return quote;
}

export function analyze(input) {
  const source = String(input || '').trim();
  if (!source) return { source, findings: [], brief: {}, checklist: [], questions: [] };
  const findings = [];
  const observed = new Set();
  let index = 0;
  let previousFeatures = [];
  for (const part of segments(source)) {
    const firstFinding = findings.length;
    const subjectRequirement = /^\s*(?:the|our|this)\s+(?:site|website|app|application|platform|system)\s+(?:must|should|will|needs? to|has to)\b/i.test(part.quote);
    const matching = FIELDS.filter(field => field.pattern.test(part.quote)
      && !(field.id === 'deliverables' && subjectRequirement));
    const exclusionOnly = /^\s*(?:excluding|without|except)\s+\S/i.test(part.quote);
    if (exclusionOnly && !matching.some(f => f.id === 'features') && !matching.some(f => f.id === 'constraints'))
      matching.push(FIELDS.find(f => f.id === 'constraints'));
    const vague = [...part.quote.matchAll(VAGUE)].map(m => m[0]);
    const uncertain = UNCERTAIN.test(part.quote) || /\?$/.test(part.quote);
    const removal = REMOVAL.test(part.quote);
    const negated = NEGATION.test(part.quote) || removal || /^\s*instead of\b/i.test(part.quote);
    for (const field of matching) {
      const vagueDetail = vague.length > 0 && (['responsibilities', 'content', 'acceptance'].includes(field.id)
        || (field.id === 'constraints' && /\b(?:roughly|approximately|around|about)\b/i.test(part.quote)));
      const alternatives = field.id === 'deadline' && /\b(?:or|either|between)\b/i.test(part.quote);
      const vagueTime = field.id === 'deadline' && (VAGUE_TIME.test(part.quote) || !TIME_VALUE.test(part.quote) || alternatives);
      const invalidDate = field.id === 'deadline' && !validCalendarDate(part.quote);
      const explicitExclusion = field.id === 'constraints' && exclusionOnly && !uncertain;
      const status = explicitExclusion ? 'Confirmed' : uncertain || negated || vagueDetail || vagueTime || invalidDate ? 'Unclear' : 'Confirmed';
      const note = invalidDate ? 'This calendar date or weekday is invalid. Confirm the intended date.' : explicitExclusion ? 'Explicit exclusion or cost limitation.' : alternatives ? 'Several dates or durations are offered. Ask which applies.' : negated ? 'Check the exclusion or negative wording before including it.' : uncertain ? 'The wording is tentative.' : vagueTime ? 'A concrete date or duration has not been established.' : vagueDetail ? 'Clarify the qualitative wording before treating this detail as confirmed.' : 'Explicitly stated in the request.';
      const match = part.quote.match(field.pattern);
      let value = vague.length && !uncertain && !negated ? cleanQualifiers(part.quote) : part.quote;
      if (field.id === 'deliverables') value = deliverableText(value);
      if (field.id === 'features') {
        const excluded = negated && (EXCLUSION.test(part.quote) || removal) && !uncertain;
        const parts = featureParts(part.quote, field.pattern);
        for (const feature of parts.filter(f => f.key !== 'feature' || parts.length === 1)) {
          const generic = feature.key === 'feature';
          const phase = phaseOf(part.quote);
          const scopeKey = featureScopeKey(feature, phase);
          findings.push({ id: 'f' + (++index), field: field.id, label: field.label, status: generic ? 'Unclear' : status, quote: part.quote,
            value: feature.value, featureKey: feature.key, phase, scopeKey, excluded, optional: OPTIONAL.test(part.quote),
            correction: CORRECTION.test(part.quote) || removal, start: part.start, end: part.end,
            note: generic ? 'Specific features have not been named.' : note });
          if (excluded) {
            findings.push({ id: 'f' + (++index), field: 'constraints', label: 'Scope exclusion',
              status: 'Confirmed', quote: part.quote, value: part.quote, featureKey: feature.key, phase, scopeKey,
              excluded: true, correction: CORRECTION.test(part.quote) || removal, start: part.start, end: part.end, note: 'Explicitly excluded from scope.' });
            observed.add('constraints');
          }
        }
      } else {
        findings.push({ id: 'f' + (++index), field: field.id, label: field.label, status, quote: part.quote, value, invalidDate, start: part.start, end: part.end, note });
      }
      observed.add(field.id);
    }
    for (const value of unfamiliarFeatures(part.quote)) {
      const phase = phaseOf(part.quote);
      const featureKey = value.toLowerCase();
      const scopeKey = featureKey + '|phase-' + phase;
      const excluded = /^\s*(?:do not|don't|must not|will not)\s+(?:include|add|support|build)\b/i.test(part.quote);
      if (excluded) {
        findings.push({ id: 'f' + (++index), field: 'constraints', label: 'Scope exclusion',
          status: uncertain ? 'Unclear' : 'Confirmed', quote: part.quote, value: 'Exclude ' + value,
          featureKey, phase, scopeKey, excluded: true, start: part.start, end: part.end,
          note: 'Explicitly excluded from scope.' });
        observed.add('constraints');
        continue;
      }
      findings.push({ id: 'f' + (++index), field: 'features', label: 'Unrecognized feature',
        status: 'Unclear', quote: part.quote, value, featureKey, phase, scopeKey,
        correction: CORRECTION.test(part.quote), start: part.start, end: part.end,
        note: 'This may be a feature. Confirm its meaning and priority with the client.' });
      observed.add('features');
    }
    const removalTarget = part.quote.match(/^\s*(?:(?:actually|please|correction)[,\s]+)?(?:remove|drop|omit|exclude)\s+(?:(?:the|a|an)\s+)?(.+?)[.!?]?$/i);
    if (removalTarget) {
      const target = removalTarget[1].trim().toLowerCase();
      const prior = findings.find(f => f.label === 'Unrecognized feature' && f.value.toLowerCase() === target && !f.superseded);
      if (prior) {
        findings.push({ id: 'f' + (++index), field: 'constraints', label: 'Scope exclusion',
          status: 'Confirmed', quote: part.quote, value: 'Exclude ' + prior.value,
          featureKey: prior.featureKey, phase: prior.phase, scopeKey: prior.scopeKey,
          excluded: true, correction: true, start: part.start, end: part.end,
          note: 'A later instruction removes this feature.' });
        observed.add('constraints');
      }
    }
    if (REJECTED_REFERENCE.test(part.quote) && previousFeatures.length) {
      const unique = [...new Map(previousFeatures.map(f => [f.scopeKey, f])).values()];
      if (unique.length === 1) {
        const prior = unique[0];
        const value = 'Exclude ' + prior.featureKey;
        const common = { quote: part.quote, contextQuote: prior.quote, start: part.start, end: part.end,
          featureKey: prior.featureKey, phase: prior.phase, scopeKey: prior.scopeKey, excluded: true, correction: true };
        findings.push({ ...common, id: 'f' + (++index), field: 'features', label: 'Features', status: 'Unclear', value,
          note: 'The later reference appears to reject the preceding feature.' });
        findings.push({ ...common, id: 'f' + (++index), field: 'constraints', label: 'Scope exclusion', status: 'Confirmed', value,
          note: 'Resolved “it” to the preceding feature. Review the source context.' });
        observed.add('features'); observed.add('constraints');
      } else {
        for (const prior of unique) {
          prior.status = 'Unclear'; prior.conflict = true; prior.conflictType = 'reference';
          prior.note = 'The later reference could refer to more than one feature.';
        }
      }
    }
    if (vague.length) {
      findings.push({ id: 'f' + (++index), field: matching[0]?.id || 'clarification', label: 'Vague wording', status: 'Unclear', quote: part.quote, start: part.start, end: part.end, note: 'Clarify: ' + [...new Set(vague)].join(', ') });
    }
    previousFeatures = findings.slice(firstFinding).filter(f => f.field === 'features' && !f.excluded && f.featureKey);
  }
  // Explicit later corrections supersede earlier instructions for the same feature.
  const featureKeys = new Set(findings.filter(f => f.scopeKey).map(f => f.scopeKey));
  for (const key of featureKeys) {
    const related = findings.filter(f => f.scopeKey === key);
    const correction = related.filter(f => f.correction).sort((a, b) => b.start - a.start)[0];
    if (!correction) continue;
    for (const finding of related.filter(f => f.start < correction.start)) {
      finding.status = 'Unclear';
      finding.superseded = true;
      finding.note = 'Superseded by a later explicit correction.';
    }
  }
  // Do not put mutually contradictory instructions into the confirmed draft.
  const excludedKeys = new Set(findings.filter(f => f.excluded && !f.superseded).map(f => f.scopeKey));
  const optionalKeys = new Set(findings.filter(f => f.optional && !f.superseded).map(f => f.scopeKey));
  const includedKeys = new Set(findings.filter(f => f.field === 'features' && !f.excluded && !f.superseded && f.status === 'Confirmed').map(f => f.scopeKey));
  for (const finding of findings) {
    if (!finding.superseded && finding.scopeKey && (excludedKeys.has(finding.scopeKey) || optionalKeys.has(finding.scopeKey)) && includedKeys.has(finding.scopeKey)) {
      finding.status = 'Unclear';
      finding.note = optionalKeys.has(finding.scopeKey)
        ? 'The feature is described as both optional and required. Confirm its priority.'
        : 'Conflicting inclusion and exclusion. Ask the client which instruction takes precedence.';
      finding.conflict = true;
      if (optionalKeys.has(finding.scopeKey)) finding.conflictType = 'optional';
    }
  }
  // A list of criteria can overlap a narrower exclusion even when its
  // complete qualifier differs. Keep the combined item out of the draft.
  const qualifiedExclusions = findings.filter(f => f.field === 'features' && f.excluded && !f.superseded);
  for (const finding of findings.filter(f => f.field === 'features' && f.status === 'Confirmed' && !f.superseded)) {
    const criteria = finding.value.match(/\bby\s+(.+?)(?=\s+(?:in|for)\s+(?:phase|release|version|iteration)\b|[.!?]|$)/i)?.[1]
      .toLowerCase().split(/\s+and\s+|,\s*/).map(s => s.trim());
    const overlap = qualifiedExclusions.some(excluded => {
      if (excluded.featureKey !== finding.featureKey || excluded.phase !== finding.phase) return false;
      const excludedCriteria = excluded.value.match(/\bby\s+(.+?)(?=[.!?]|$)/i)?.[1].toLowerCase().trim();
      return !excludedCriteria || criteria?.includes(excludedCriteria);
    });
    if (overlap) {
      finding.status = 'Unclear';
      finding.conflict = true;
      finding.note = 'Part of this feature overlaps an exclusion. Confirm the remaining criteria.';
    }
  }
  for (const kind of ['deadline', 'launch date']) {
    const statements = findings.filter(f => f.field === 'deadline' && (f.status === 'Confirmed' || f.invalidDate) && timelineKind(f.quote) === kind);
    const correction = statements.filter(f => /^\s*(?:actually|correction|instead|revised|update|updated)\b/i.test(f.quote)
      || /\b(?:date|deadline)\s+(?:is now|has (?:been )?(?:changed|moved|revised)|was (?:changed|moved|revised))\b/i.test(f.quote))
      .at(-1);
    if (correction) {
      for (const finding of statements.filter(f => f.start < correction.start)) {
        finding.status = 'Unclear';
        finding.superseded = true;
        finding.note = 'Superseded by a later explicit date correction.';
      }
    }
    const current = statements.filter(f => !f.superseded && f.status === 'Confirmed');
    const parts = current.map(f => dateParts(f.quote));
    const conflict = parts.some((a, i) => parts.slice(i + 1).some(b => datesConflict(a, b)));
    const precisionIssue = parts.some((a, i) => parts.slice(i + 1).some(b => a && b && !datesComparable(a, b)));
    if (conflict) {
      for (const finding of current) {
        finding.status = 'Unclear';
        finding.conflict = true;
        finding.conflictType = precisionIssue ? 'date precision' : kind;
        finding.note = precisionIssue ? 'The date descriptions cannot be reconciled without more detail.'
          : 'Different dates are stated for the ' + kind + '. Confirm which date applies.';
      }
    } else {
      // Prefer the most complete statement when another gives the same date.
      for (let i = 0; i < current.length; i++) {
        const a = parts[i];
        if (!a) continue;
        const better = parts.findIndex((b, j) => b && j !== i
          && Object.keys(a).every(key => a[key] === b[key])
          && (datePrecision(b) > datePrecision(a) || (datePrecision(b) === datePrecision(a) && j > i)));
        if (better !== -1) {
          current[i].status = 'Unclear';
          current[i].superseded = true;
          current[i].note = 'The same date is stated elsewhere with equal or greater detail.';
        }
      }
    }
  }
  // Hosting included in a budget and paid separately by the client needs
  // clarification about what the quoted amount covers.
  const hostingBudget = findings.filter(f => f.field === 'constraints' && f.status === 'Confirmed'
    && /\b(?:budget|cost|limit|[$€£₹])/.test(f.quote.toLowerCase())
    && /\b(?:including|includes?|inclusive of)\s+hosting\b/i.test(f.quote));
  const clientHosting = findings.filter(f => f.field === 'constraints' && f.status === 'Confirmed'
    && /\bclient\s+(?:will\s+)?(?:pays?|covers?|funds?|is paying for)\s+(?:for\s+)?hosting\b/i.test(f.quote));
  if (hostingBudget.length && clientHosting.length) {
    for (const finding of [...hostingBudget, ...clientHosting]) {
      finding.status = 'Unclear';
      finding.conflict = true;
      finding.conflictType = 'cost';
      finding.note = 'Clarify whether client-paid hosting is included in the quoted budget.';
    }
  }
  for (const field of FIELDS) {
    if (!observed.has(field.id)) findings.push({ id: 'f' + (++index), field: field.id, label: field.label, status: 'Missing', quote: '', note: 'No detail found for this area.' });
  }
  return { source, findings, ...derive(findings) };
}

export function derive(findings) {
  const brief = {};
  for (const field of FIELDS) {
    const confirmed = [...new Set(findings.filter(f => f.field === field.id && f.status === 'Confirmed').map(f => f.value || f.quote || f.note))];
    brief[field.id] = confirmed.length ? (field.id === 'features' ? confirmed.join('; ')
      : confirmed.map((value, index) => index < confirmed.length - 1 && !/[.!?]$/.test(value) ? value + '.' : value).join(' ')) : 'To be confirmed';
  }
  const checklist = [...new Map(findings.filter(f => f.status === 'Confirmed' && ['deliverables', 'features', 'acceptance'].includes(f.field)).map(f => {
    const text = f.value || f.quote || f.note;
    return [text, { key: text, text, done: false }];
  })).values()];
  const questions = [];
  const pending = new Set(findings.filter(f => f.status !== 'Confirmed' && !f.superseded
    && !(f.excluded && !f.conflict)
    && f.label !== 'Unrecognized feature'
    && !(f.field === 'features' && f.phase && f.phase !== '1')).map(f => f.field));
  const priority = ['deliverables', 'features', 'acceptance', 'deadline', 'responsibilities', 'content', 'constraints'];
  const questionedExcerpts = new Set();
  for (const id of priority) {
    const field = FIELDS.find(f => f.id === id);
    if (pending.has(id)) {
      const unclear = findings.find(f => f.field === id && f.status === 'Unclear' && f.label !== 'Vague wording' && f.quote);
      const excerpt = unclear ? unclear.quote.slice(0, 110) + (unclear.quote.length > 110 ? '…' : '') : '';
      if (excerpt && questionedExcerpts.has(excerpt)) continue;
      if (excerpt) questionedExcerpts.add(excerpt);
      questions.push({ text: field.question + (excerpt ? ' Please clarify “' + excerpt + '”' + (/[.!?]$/.test(excerpt) ? '' : '.') : ''), selected: true });
    }
  }
  const laterPhases = new Map(findings.filter(f => f.field === 'features' && f.phase && f.phase !== '1'
    && f.status === 'Unclear' && !f.superseded && !f.conflict).map(f => [f.scopeKey, f]));
  for (const f of laterPhases.values()) {
    questions.push({ text: 'Should “' + f.featureKey + '” be included in phase ' + f.phase + '?', selected: true });
  }
  const unfamiliar = new Map(findings.filter(f => f.label === 'Unrecognized feature' && f.status === 'Unclear' && !f.superseded)
    .map(f => [f.scopeKey, f]));
  questions.unshift(...[...unfamiliar.values()].map(f => ({
    text: 'What should “' + f.value + '” do, and is it required for phase ' + f.phase + '?', selected: true
  })));
  const vague = findings.find(f => f.label === 'Vague wording' && f.status === 'Unclear');
  if (vague) questions.splice(Math.min(2, questions.length), 0, { text: 'What measurable criteria should replace the vague wording in “' + vague.quote.slice(0, 110) + (vague.quote.length > 110 ? '…' : '') + '”?', selected: true });
  const conflict = findings.find(f => f.conflict);
  if (conflict) questions.unshift({ text: conflict.conflictType === 'date precision'
    ? 'What is the full date? The current date descriptions cannot be compared.'
    : conflict.field === 'deadline'
    ? 'The request gives different ' + (conflict.conflictType === 'launch date' ? 'launch dates' : 'project deadlines') + '. Which date should we use?'
    : conflict.conflictType === 'cost'
      ? 'Does the quoted budget include hosting paid for by the client?'
    : conflict.conflictType === 'reference'
      ? 'Which feature does the later decision refer to?'
    : conflict.conflictType === 'optional'
      ? 'Is “' + conflict.featureKey + '” required for the first release or optional?'
    : 'The request contains conflicting instructions about “' + conflict.featureKey + '”. Should this feature be included or excluded?', selected: true });
  if (findings.some(f => f.invalidDate && !f.superseded)) {
    questions.unshift({ text: 'What is the intended calendar date? One date or weekday is invalid.', selected: true });
  }
  for (const question of questions) question.key = question.text;
  return { brief, checklist, questions };
}

export function exportText(state) {
  return ['BRIEFREADY — PROJECT BRIEF', '', 'Original request', state.source, '', 'Project brief', ...FIELDS.map(f => f.label + ': ' + (state.brief[f.id] || 'To be confirmed')), '', 'Deliverables checklist', ...(state.checklist.length ? state.checklist.map(c => '[' + (c.done ? 'x' : ' ') + '] ' + c.text) : ['To be confirmed']), '', 'Client questions', ...(state.questions.filter(q => q.selected).map((q, i) => (i + 1) + '. ' + q.text)), '', 'Review notes', ...state.findings.filter(f => f.status !== 'Confirmed').map(f => f.status + ' — ' + f.label + (f.quote ? ': “' + f.quote + '”' : ''))].join('\n');
}
