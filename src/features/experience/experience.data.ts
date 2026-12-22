import type { LogoId } from '../../shared/config/logos';

// `start` and `end` (year-month) place each role on the 3D staircase; leave `end` empty for the current role.
// Matches the CV in public/. Update both together.
export const experience = [
  {
    role: 'Assistant Director, Head of Internal Control & Compliance',
    logo: 'icab' as LogoId,
    org: 'ICAB',
    orgFull: 'Institute of Chartered Accountants of Bangladesh (ICAB)',
    period: 'Jul 2026 to present',
    start: '2026-07',
    end: '',
    points: [
      'Lead the ICC function and its annual risk-based internal audit plan.',
      'Pre-audit daily transactions across revenue, procurement, expenditure and payroll.',
      'Audit bank reconciliations, fixed assets, inventory, budgets and regional offices.',
      'Report findings to the Audit Committee and follow up on corrective actions.',
    ],
  },
  {
    role: 'Assistant Director, Membership & Practice Administration and Council & Executive Affairs',
    logo: 'icab' as LogoId,
    org: 'ICAB',
    orgFull: 'Institute of Chartered Accountants of Bangladesh (ICAB)',
    period: 'Jan 2022 to Jun 2026',
    start: '2022-01',
    end: '2026-06',
    points: [
      'Advised senior executives and firm partners on regulatory and membership matters.',
      'Wrote board papers, policy notes and briefing materials for the Council and Executive Committee.',
      'Ran membership and Certificate of Practice approvals as a front-line regulatory control.',
      'Drafted MoUs, concept notes and policy papers.',
    ],
  },
  {
    role: 'Senior Officer, Membership & Practice Administration',
    logo: 'icab' as LogoId,
    org: 'ICAB',
    orgFull: 'Institute of Chartered Accountants of Bangladesh (ICAB)',
    period: 'Feb 2020 to Dec 2021',
    start: '2020-02',
    end: '2021-12',
    points: [
      'Verified membership and practice applications and reviewed legal documents.',
      'Kept application records accurate and ready for audit.',
    ],
  },
  {
    role: 'Territory Officer',
    logo: 'bkash' as LogoId,
    org: 'bKash Limited',
    orgFull: 'bKash Limited',
    period: 'Dec 2018 to Aug 2019',
    start: '2018-12',
    end: '2019-08',
    points: [
      'Trained and onboarded over 1,000 agents, merchants and sales staff.',
      'Led more than 50 marketing and operational campaigns.',
    ],
  },
];
