// Labeled offline qualifier. This is not an LLM and does not call AI Connect.
// It uses the same playbooks as the MCP server so a reviewer can run the demo
// with no wallet, no site key, and no paid provider account.

import { PLAYBOOKS, VERTICALS } from './partners.mjs';

const OFFLINE_BANNER = 'OFFLINE MOCK: not an AI Connect answer. No model was called.';

function normalize(text) {
  return String(text ?? '')
    .toLowerCase()
    .replace(/[^a-z0-9+\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function detectVertical(description) {
  const text = normalize(description);
  const scores = VERTICALS.map((vertical) => {
    const hints = PLAYBOOKS[vertical].scoreHints;
    const strong = hints.strong.filter((word) => hasWord(text, word)).length;
    const weak = hints.weak.filter((word) => hasWord(text, word)).length;
    return { vertical, score: strong * 2 - weak * 3 };
  });
  scores.sort((a, b) => b.score - a.score);
  if (scores[0].score <= 0) {
    return { vertical: 'platform', confidence: 'low' };
  }
  return { vertical: scores[0].vertical, confidence: scores[0].score >= 4 ? 'high' : 'medium' };
}

function hasWord(text, word) {
  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(?:^|\\s)${escaped}(?:\\s|$)`).test(text);
}

function countHits(text, words) {
  return words.filter((word) => hasWord(text, word)).length;
}

export function qualifyOffline(description) {
  const raw = String(description ?? '').trim();
  if (!raw) {
    return { error: 'A company description is required.' };
  }

  const text = normalize(raw);
  const detected = detectVertical(raw);
  const playbook = PLAYBOOKS[detected.vertical];
  const strongHits = countHits(text, playbook.scoreHints.strong);
  const weakHits = countHits(text, playbook.scoreHints.weak);
  const lengthBonus = raw.length > 80 ? 8 : 0;
  const namedBonus = /[A-Z][a-z]+/.test(raw) ? 6 : 0;
  let fitScore = 42 + strongHits * 9 + lengthBonus + namedBonus - weakHits * 18;
  if (detected.confidence === 'low') {
    fitScore -= 12;
  }
  fitScore = Math.max(8, Math.min(92, fitScore));

  const commission = playbook.commissionModels[fitScore >= 70 ? 0 : 1] ?? playbook.commissionModels[0];
  const companyGuess = raw.split(/[.,\n]/)[0].trim().slice(0, 80) || 'your team';

  const assessment = {
    mode: 'offline-mock',
    banner: OFFLINE_BANNER,
    companyDescription: raw,
    vertical: detected.vertical,
    verticalTitle: playbook.title,
    verticalConfidence: detected.confidence,
    fitScore,
    fitLabel: fitScore >= 75 ? 'strong' : fitScore >= 55 ? 'possible' : 'weak',
    why: [
      `Matched the ${playbook.title} playbook with ${detected.confidence} confidence.`,
      strongHits
        ? `Found ${strongHits} ICP signal word(s) from the playbook.`
        : 'Found few ICP signal words, so the score stays cautious.',
      playbook.icp[0],
    ],
    valueProposition: playbook.valueProposition,
    commissionModel: commission,
    outreachDraft: [
      `Hello ${companyGuess} team,`,
      '',
      `I work on B2B partnerships and read your note: ${raw.slice(0, 180)}${raw.length > 180 ? '...' : ''}`,
      '',
      playbook.valueProposition,
      '',
      `A first step could be a short call to test the ${commission.name.toLowerCase()} on one live flow. ${playbook.outreachTone}`,
      '',
      'If that is useful, I can send a one page outline before we speak.',
    ].join('\n'),
    nextStep: 'Run the same description in the AI Connect chat for a live assessment on the visitor\'s own model.',
  };

  return { assessment };
}

export function formatAssessment(assessment) {
  const lines = [
    assessment.banner,
    '',
    `Vertical: ${assessment.verticalTitle} (${assessment.vertical}, ${assessment.verticalConfidence} confidence)`,
    `Fit score: ${assessment.fitScore} / 100 (${assessment.fitLabel})`,
    '',
    'Why:',
    ...assessment.why.map((item) => `- ${item}`),
    '',
    'Value proposition:',
    assessment.valueProposition,
    '',
    'Suggested commission model:',
    `${assessment.commissionModel.name}`,
    `When: ${assessment.commissionModel.when}`,
    `Terms: ${assessment.commissionModel.terms}`,
    '',
    'First outreach draft:',
    assessment.outreachDraft,
    '',
    assessment.nextStep,
  ];
  return `${lines.join('\n')}\n`;
}

export { OFFLINE_BANNER };
