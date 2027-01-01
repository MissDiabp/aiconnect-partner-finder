// Partnership playbooks and sample leads. The MCP server serves these to the
// visitor's model. The offline CLI reads the same data for a labeled mock run.

export const VERTICALS = ['clinic', 'developer', 'platform'];

export const PLAYBOOKS = {
  clinic: {
    vertical: 'clinic',
    title: 'Clinic and care provider',
    icp: [
      'Outpatient, specialty, or occupational clinic with more than one site or a clear referral flow',
      'Named clinical lead or operations owner who can sign a partner agreement',
      'Need for patient intake, occupational health contracts, or a complementary service line',
    ],
    disqualifiers: [
      'No named decision maker and no volume signal',
      'Consumer wellness brand with no clinic operations',
    ],
    scoreHints: {
      strong: ['clinic', 'hospital', 'physician', 'patient', 'referral', 'occupational'],
      weak: ['blog', 'influencer', 'dropship'],
    },
    valueProposition:
      'A clinic partner agreement that sends qualified patients or employer groups, with shared intake and a clear handoff, so both sides grow visits without buying ads on a single API key.',
    commissionModels: [
      {
        name: 'Referral fee per completed first visit',
        when: 'The clinic mainly needs new patients from a complementary partner.',
        terms: 'Fixed fee per attended first visit, paid monthly, with a 90 day clawback if the patient does not attend.',
      },
      {
        name: 'Revenue share on a bundled service',
        when: 'The partner delivers a service inside the clinic, such as diagnostics or occupational screening.',
        terms: '12 to 18 percent of collected revenue on the bundled service, reviewed after the first quarter.',
      },
    ],
    outreachTone: 'Respect clinical time. Name the patient or employer flow. Ask for a 20 minute operations call, not a product demo.',
  },
  developer: {
    vertical: 'developer',
    title: 'Real estate developer',
    icp: [
      'Active residential or mixed use pipeline with units still to sell or lease',
      'Works with brokers, agencies, or local service partners',
      'Needs co-marketing, buyer services, or a channel that reaches relocating households',
    ],
    disqualifiers: [
      'Land bank with no active project and no sales team',
      'Single private listing with no company behind it',
    ],
    scoreHints: {
      strong: ['developer', 'residential', 'units', 'project', 'broker', 'lease', 'handover'],
      weak: ['hobby', 'one apartment'],
    },
    valueProposition:
      'A developer partnership that puts a trusted local service or buyer channel in front of households at reservation and handover, with co-branded materials and a tracked introduction.',
    commissionModels: [
      {
        name: 'Introduction fee per reserved unit',
        when: 'The partner introduces a buyer or tenant who then reserves a unit.',
        terms: 'Fee per completed reservation, paid after the cooling off period, capped per project.',
      },
      {
        name: 'Co-marketing retainer plus success fee',
        when: 'The partner runs joint campaigns or on-site buyer services across a project.',
        terms: 'Small monthly retainer for the campaign window, plus a success fee on attributed reservations.',
      },
    ],
    outreachTone: 'Talk pipeline, absorption, and handover dates. Offer a project specific pilot, not a generic agency pitch.',
  },
  platform: {
    vertical: 'platform',
    title: 'Software or marketplace platform',
    icp: [
      'Product used by clinics, developers, brokers, or other B2B operators',
      'Distribution, embed, or co-sell motion already in place',
      'Clear buyer persona and a reason to add an AI or partner workflow',
    ],
    disqualifiers: [
      'No live customers and no integration surface',
      'Consumer app with no B2B buyer',
    ],
    scoreHints: {
      strong: ['saas', 'platform', 'api', 'marketplace', 'integration', 'customers', 'embedded', 'distribution'],
      weak: ['waitlist only', 'idea stage'],
    },
    valueProposition:
      'A platform partnership that lets the product offer an AI workflow on each customer\'s own model account, so the platform adds the feature without taking on inference cost or holding provider keys.',
    commissionModels: [
      {
        name: 'Revenue share on referred subscriptions',
        when: 'The platform introduces customers who then buy a paid partner plan.',
        terms: 'Share of first year subscription revenue, paid quarterly, with a named partner manager.',
      },
      {
        name: 'Embedded distribution with usage share',
        when: 'The partner feature ships inside the platform for the platform\'s customers.',
        terms: 'No listing fee. Share of paid usage or plan upgrades attributed to the embed, reviewed each quarter.',
      },
    ],
    outreachTone: 'Lead with the customer workflow and who pays for inference. Ask for a technical and partnerships call together.',
  },
};

export const SAMPLE_LEADS = [
  {
    id: 'northstar-clinic',
    name: 'Northstar Family Clinic',
    vertical: 'clinic',
    region: 'Austin, United States',
    summary:
      'Four site family clinic with occupational health contracts, 18 physicians, and about 40,000 visits a year. Looking for referral partners and a cleaner intake handoff.',
  },
  {
    id: 'harbor-pine',
    name: 'Harbor and Pine Developments',
    vertical: 'developer',
    region: 'Riga and Tallinn',
    summary:
      'Mid-size residential developer with 3 active projects and 420 units. Works with local brokers and wants co-marketing with home services at handover.',
  },
  {
    id: 'caregrid',
    name: 'CareGrid',
    vertical: 'platform',
    region: 'DACH',
    summary:
      'Clinic scheduling SaaS used by 200 outpatient clinics. Looking for distribution partners and an embedded assistant for patient FAQs.',
  },
];

export const LIST_VERTICALS = 'list_verticals';
export const GET_PLAYBOOK = 'get_playbook';
export const SEARCH_SAMPLE_LEADS = 'search_sample_leads';
export const GET_SAMPLE_LEAD = 'get_sample_lead';

export const PARTNER_TOOLS = [
  {
    name: LIST_VERTICALS,
    description: 'List the partner verticals this desk qualifies: clinic, developer, and platform.',
    inputSchema: { type: 'object', properties: {} },
    annotations: { readOnlyHint: true },
  },
  {
    name: GET_PLAYBOOK,
    description:
      'Get the scoring criteria, value proposition, commission models, and outreach tone for one vertical. Call this before scoring a company.',
    inputSchema: {
      type: 'object',
      properties: {
        vertical: {
          type: 'string',
          enum: VERTICALS,
          description: 'The partner vertical: clinic, developer, or platform.',
        },
      },
      required: ['vertical'],
    },
    annotations: { readOnlyHint: true },
  },
  {
    name: SEARCH_SAMPLE_LEADS,
    description:
      'Search the sample partner leads by name, vertical, region, or words in the summary. With no query it lists every sample lead.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Words to match. Leave out to list every sample lead.' },
        vertical: {
          type: 'string',
          enum: VERTICALS,
          description: 'Limit results to one vertical. Leave out for any vertical.',
        },
      },
    },
    annotations: { readOnlyHint: true },
  },
  {
    name: GET_SAMPLE_LEAD,
    description: 'Get one sample lead by its id, such as northstar-clinic.',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string', description: 'The sample lead id.' },
      },
      required: ['id'],
    },
    annotations: { readOnlyHint: true },
  },
];

export function readVertical(value) {
  if (typeof value !== 'string' || !VERTICALS.includes(value)) {
    return { error: `vertical must be one of ${VERTICALS.join(', ')}. It was ${JSON.stringify(value)}.` };
  }
  return { vertical: value };
}

export function listVerticals() {
  return VERTICALS.map((id) => ({
    id,
    title: PLAYBOOKS[id].title,
  }));
}

export function getPlaybook(args) {
  const parsed = readVertical(args?.vertical);
  if ('error' in parsed) {
    return parsed;
  }
  return { playbook: PLAYBOOKS[parsed.vertical] };
}

export function searchSampleLeads(args = {}) {
  const query = typeof args.query === 'string' ? args.query.trim().toLowerCase() : '';
  let vertical = null;
  if (args.vertical !== undefined && args.vertical !== null && args.vertical !== '') {
    const parsed = readVertical(args.vertical);
    if ('error' in parsed) {
      return parsed;
    }
    vertical = parsed.vertical;
  }
  const leads = SAMPLE_LEADS.filter((lead) => {
    if (vertical && lead.vertical !== vertical) {
      return false;
    }
    if (!query) {
      return true;
    }
    const haystack = `${lead.id} ${lead.name} ${lead.vertical} ${lead.region} ${lead.summary}`.toLowerCase();
    return query.split(/\s+/).every((word) => haystack.includes(word));
  });
  return { leads };
}

export function getSampleLead(args) {
  const id = typeof args?.id === 'string' ? args.id.trim() : '';
  if (!id) {
    return { error: 'id must be a sample lead id, such as northstar-clinic.' };
  }
  const lead = SAMPLE_LEADS.find((item) => item.id === id);
  if (!lead) {
    return { error: `No sample lead with id ${JSON.stringify(id)}.` };
  }
  return { lead };
}

export function callPartnerTool(name, args = {}) {
  if (name === LIST_VERTICALS) {
    return { verticals: listVerticals() };
  }
  if (name === GET_PLAYBOOK) {
    return getPlaybook(args);
  }
  if (name === SEARCH_SAMPLE_LEADS) {
    return searchSampleLeads(args);
  }
  if (name === GET_SAMPLE_LEAD) {
    return getSampleLead(args);
  }
  return { error: `Unknown tool ${name}` };
}
