export const localKeys = {
  profile: 'scholly-profile',
  saved: 'scholly-saved',
  tracker: 'scholly-tracker',
  savedJobs: 'scholly-saved-jobs'
};

export const localRead = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
};

export const localWrite = (key, value) => {
  localStorage.setItem(key, JSON.stringify(value));
};

export function getApplicationUrl(value) {
  try {
    let candidate = String(value || '').trim();
    if (candidate && !/^[a-z][a-z\d+.-]*:/i.test(candidate)) {
      candidate = `https://${candidate}`;
    }
    const url = new URL(candidate);
    return ['https:', 'http:'].includes(url.protocol) ? url.href : '';
  } catch {
    return '';
  }
}

export function formatLiveDate(dateStr) {
  if (!dateStr) return 'Check official portal';
  const s = String(dateStr).trim();
  const isoMatch = s.match(/(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) {
    const d = new Date(Number(isoMatch[1]), Number(isoMatch[2]) - 1, Number(isoMatch[3]));
    if (!Number.isNaN(d.getTime())) {
      const extra = s.replace(/^\d{4}-\d{2}-\d{2}/, '').trim();
      const formatted = d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
      return extra ? `${formatted} ${extra}` : formatted;
    }
  }
  return s;
}

export function getTypeBadge(s) {
  const cats = (s.eligible_categories || '').toLowerCase();
  const name = (s.scholarship_name || '').toLowerCase();
  if (name.includes('central') || name.includes('national') || name.includes('nsp') || name.includes('pfms')) {
    return { cls: 'badge-national', label: '🏛️ National' };
  }
  if (cats.includes('minority')) {
    return { cls: 'badge-state', label: '🌙 Minority' };
  }
  if (name.includes('state') || name.includes('pradesh') || name.includes('mukhyamantri')) {
    return { cls: 'badge-state', label: '🗺️ State' };
  }
  return { cls: 'badge-default', label: '🏢 Direct' };
}

export function courseMatches(s, selectedCourse) {
  const courseText = (s.eligible_courses || '').toLowerCase();
  const normalized = selectedCourse.toLowerCase();
  const matchers = {
    engineering: /b\.?\s*tech|btech|(?:^|[^a-z])b\.?\s*e(?:[^a-z]|$)|engineering|technology|\btech\b/i,
    medical: /\b(mbbs|medical|nursing|pharmacy|bds|dental|doctor)\b/i,
    arts: /\b(arts?|humanities|social sciences?|b\.?\s*com|bcom|commerce|accountancy|bba|mba|management|general degree|other ug)\b/i,
    science: /\b(b\.?\s*sc|bsc|science|stem|integrated\s*msc|general degree|other ug)\b/i,
    commerce: /\b(b\.?\s*com|bcom|commerce|accountancy|general degree|other ug)\b/i,
    law: /\b(law|llb|legal)\b/i,
    management: /\b(mba|management|business administration|professional ug|other professional)\b/i,
    iti: /\b(iti|diploma|polytechnic|vocational)\b/i,
    pg: /\b(post[\s-]?graduate|masters?|m\.?\s*sc|m\.?\s*tech|m\.?\s*com|mba|pg|ph\.?d|research|doctorate)\b/i,
    phd: /\b(ph\.?d|research|doctorate)\b/i
  };
  if (matchers[normalized]) return matchers[normalized].test(courseText);
  return courseText.split(/[;,]/).some(value => value.trim() === normalized);
}

export function isDedicatedCategoryMatch(s, selectedCategory) {
  const normalize = value => String(value || '').trim().toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const categories = (s.eligible_categories || '').split(/[;,]/).map(normalize).filter(Boolean);
  const gender = (s.target_gender || '').trim().toLowerCase();
  const name = (s.scholarship_name || '').toLowerCase();
  if (!selectedCategory) return false;
  if (selectedCategory === 'sc/st') {
    return categories.some(v => ['sc', 'st', 'obc', 'bc', 'ebc', 'sebc', 'mbc', 'vjnt', 'sbc', 'dnt', 'oec', 'scheduled caste', 'scheduled tribe', 'backward class', 'other backward classes'].includes(v));
  }
  if (selectedCategory === 'sc') return categories.some(v => ['sc', 'scheduled caste'].includes(v));
  if (selectedCategory === 'st') return categories.some(v => ['st', 'scheduled tribe'].includes(v));
  if (selectedCategory === 'obc') return categories.some(v => ['obc', 'bc', 'ebc', 'sebc', 'backward class', 'other backward classes'].includes(v));
  if (selectedCategory === 'girls' || selectedCategory === 'female' || selectedCategory === 'women') {
    return gender === 'female' || categories.some(v => ['female', 'girls', 'women'].includes(v)) || /\b(girl|girls|women|woman|female|mahila|kanya|pragati|begum)\b/i.test(name);
  }
  if (selectedCategory === 'merit') {
    return name.includes('merit') || Number(s.min_academic_percentage) > 0 || /merit/i.test(s.seats_quota || '');
  }
  if (selectedCategory === 'minority') {
    return categories.some(v => ['minority', 'muslim', 'christian', 'sikh', 'buddhist', 'neo buddhist', 'jain', 'parsi', 'zoroastrian'].includes(v)) || /\b(minority|muslim|christian|sikh|buddhist|jain|parsi|maulana)\b/i.test(name);
  }
  if (selectedCategory === 'general') return categories.includes('general') || categories.includes('ews');
  return categories.includes(selectedCategory);
}

export function categoryMatches(s, selectedCategory, dedicatedOnly = false) {
  const normalize = value => String(value || '').trim().toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const categories = (s.eligible_categories || '').split(/[;,]/).map(normalize).filter(Boolean);
  const gender = (s.target_gender || '').trim().toLowerCase();
  if (!selectedCategory) return true;
  if (isDedicatedCategoryMatch(s, selectedCategory)) return true;
  if (dedicatedOnly) return false;
  const isOpenToAllCategory = !categories.length || categories.some(v => ['all', 'all categories', 'all students', 'open to all', 'any category'].includes(v));
  if (selectedCategory === 'girls' || selectedCategory === 'female' || selectedCategory === 'women') {
    return isOpenToAllCategory && (!gender || gender === 'all');
  }
  return isOpenToAllCategory;
}

const TFIDF_STOPWORDS = new Set([
  'the', 'and', 'for', 'of', 'in', 'to', 'a', 'is', 'with', 'on', 'at', 'by', 'or', 'an', 'as', 'from', 'that', 'this', 'are', 'be', 'scheme', 'scholarship', 'award', 'india'
]);

export const TFIDF_SYNONYMS = {
  christianity: ['christian', 'minority'],
  christian: ['christian', 'minority'],
  muslim: ['muslim', 'minority'],
  islam: ['muslim', 'minority'],
  sikh: ['sikh', 'minority'],
  buddhist: ['buddhist', 'minority'],
  jain: ['jain', 'minority'],
  girls: ['girls', 'female', 'women'],
  girl: ['girls', 'female', 'women'],
  female: ['girls', 'female', 'women'],
  women: ['girls', 'female', 'women'],
  engineering: ['engineering', 'btech', 'be', 'tech'],
  btech: ['engineering', 'btech', 'be'],
  medical: ['medical', 'mbbs', 'nursing', 'pharmacy'],
  mbbs: ['medical', 'mbbs'],
  sc: ['sc', 'scheduled', 'caste'],
  st: ['st', 'scheduled', 'tribe'],
  obc: ['obc', 'backward', 'bc', 'ebc'],
  'sc/st': ['sc', 'st', 'obc', 'bc', 'ebc', 'scheduled']
};

export function tokenizeText(text, expandSynonyms = false) {
  const baseTokens = String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(token => token.length > 1 && !TFIDF_STOPWORDS.has(token));

  if (!expandSynonyms) return baseTokens;
  const expanded = [];
  baseTokens.forEach(token => {
    expanded.push(token);
    if (TFIDF_SYNONYMS[token]) {
      TFIDF_SYNONYMS[token].forEach(syn => {
        if (syn !== token) expanded.push(syn);
      });
    }
  });
  return expanded;
}

export function buildScholarshipTfIdfIndex(scholarships) {
  const N = scholarships.length || 1;
  const docFreq = new Map();
  const rawDocs = scholarships.map(s => {
    const text = [
      s.scholarship_name,
      s.scholarship_name,
      s.provider_name,
      s.scholarship_type,
      s.eligible_categories,
      s.eligible_categories,
      s.eligible_courses,
      s.eligible_courses,
      s.target_state,
      s.target_gender,
      s.target_gender,
      s.reward_amount_text,
      s.application_mode,
      s.disbursement_mode
    ].filter(Boolean).join(' ');
    const tokens = tokenizeText(text);
    const tf = new Map();
    tokens.forEach(t => tf.set(t, (tf.get(t) || 0) + 1));
    tf.forEach((_count, term) => docFreq.set(term, (docFreq.get(term) || 0) + 1));
    return { s, tf, len: tokens.length || 1 };
  });

  const idf = new Map();
  docFreq.forEach((df, term) => {
    idf.set(term, Math.log((N + 1) / (df + 1)) + 1);
  });

  const docs = new Map();
  rawDocs.forEach(({ s, tf, len }) => {
    const vec = new Map();
    let normSq = 0;
    tf.forEach((count, term) => {
      const weight = (count / len) * (idf.get(term) || 1);
      vec.set(term, weight);
      normSq += weight * weight;
    });
    docs.set(s, { vec, norm: Math.sqrt(normSq) || 1 });
  });

  return { count: scholarships.length, idf, docs };
}

export function computeTfIdfCosineSimilarity(queryText, scholarship, index) {
  const tokens = tokenizeText(queryText, true);
  if (!tokens.length || !index) return 0;

  const docEntry = index.docs.get(scholarship);
  if (!docEntry) return 0;

  const qTf = new Map();
  tokens.forEach(t => qTf.set(t, (qTf.get(t) || 0) + 1));

  let dot = 0;
  let qNormSq = 0;
  qTf.forEach((count, term) => {
    const qWeight = (count / tokens.length) * (index.idf.get(term) || 1);
    qNormSq += qWeight * qWeight;
    const dWeight = docEntry.vec.get(term);
    if (dWeight) dot += qWeight * dWeight;
  });

  const qNorm = Math.sqrt(qNormSq);
  if (!qNorm || !docEntry.norm) return 0;
  return dot / (qNorm * docEntry.norm);
}

export function profileHasSignals(filters) {
  return Boolean(filters.q || filters.category || filters.course || filters.state || filters.income || filters.percent);
}

export function computeSmartMatches(scholarships, filters, index) {
  if (!profileHasSignals(filters) || !scholarships.length) return new Map();

  const catQuery = filters.category ? (TFIDF_SYNONYMS[filters.category.toLowerCase()] || [filters.category]).join(' ') : '';
  const courseQuery = filters.course ? (TFIDF_SYNONYMS[filters.course.toLowerCase()] || [filters.course]).join(' ') : '';
  const semanticQuery = [filters.q, catQuery, courseQuery, filters.state].filter(Boolean).join(' ');

  const rawEntries = scholarships.map(s => ({
    s,
    cosineSim: semanticQuery ? computeTfIdfCosineSimilarity(semanticQuery, s, index) : 0,
    dedicatedCat: filters.category ? isDedicatedCategoryMatch(s, filters.category.toLowerCase()) : false
  }));
  const maxSim = rawEntries.reduce((max, item) => Math.max(max, item.cosineSim), 0);

  return new Map(rawEntries.map(({ s, cosineSim, dedicatedCat }) => {
    const reasons = [];
    const normalizedSim = maxSim > 0 ? cosineSim / maxSim : 0;

    let score = semanticQuery ? 20 + normalizedSim * 62 : 55;
    if (cosineSim >= 0.08) {
      reasons.push(`TF-IDF similarity ${Math.round(normalizedSim * 100)}%`);
    }
    if (filters.category && dedicatedCat) {
      score += 12;
      reasons.push(`Dedicated ${filters.category} scheme`);
    } else if (filters.category && categoryMatches(s, filters.category.toLowerCase(), false)) {
      score += 4;
      reasons.push('Open to your category');
    }
    if (filters.course && courseMatches(s, filters.course)) {
      score += 8;
      reasons.push('Course matches stream');
    }
    if (filters.income && Number(s.max_family_income_inr) >= Number(filters.income)) {
      score += 4;
      reasons.push('Income within limit');
    }
    if (filters.percent && (!s.min_academic_percentage || Number(filters.percent) >= Number(s.min_academic_percentage))) {
      score += 4;
      reasons.push('Meets % criteria');
    }
    if (!reasons.length) reasons.push('Matches active criteria');

    return [s, { score: Math.min(Math.max(Math.round(score), 18), 98), reasons: reasons.slice(0, 3) }];
  }));
}
