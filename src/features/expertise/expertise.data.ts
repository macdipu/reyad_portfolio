import type { LogoId } from '../../shared/config/logos';

export interface Skill { name: string; note: string; logo?: LogoId }

// Notes come from the CV and intaxbd.com. The regulatory notes say what each law covers.
export const expertise: { group: string; skills: Skill[]; proof: { href: string; label: string } }[] = [
  {
    group: 'Governance and compliance',
    skills: [
      { name: 'Internal audit', note: 'Sole internal audit professional at ICAB, leading the Internal Control & Compliance function.', logo: 'icab' },
      { name: 'Internal control framework', note: 'Recommending improvements to internal controls, SOPs and institutional governance.', logo: 'icab' },
      { name: 'Regulatory compliance', note: 'Reviewing compliance with tax and VAT laws, ICAB regulations and financial policies.', logo: 'icab' },
      { name: 'Corporate governance', note: 'Board papers, policy notes and agendas for Council and Executive Committee meetings.', logo: 'icab' },
      { name: 'Risk assessment', note: 'Presenting risk assessments and audit findings to the Audit Committee.', logo: 'icab' },
      { name: 'Fraud risk', note: 'Identifying potential fraud risks and recommending corrective action.', logo: 'icab' },
      { name: 'Policy and SOP review', note: 'Reviewing procurement guidelines, HR procedures and SOPs, and recommending improvements.', logo: 'icab' },
      { name: 'Board reporting', note: 'Turning complex regulatory and operational matters into clear papers, ready for a decision.', logo: 'icab' },
    ],
    proof: { href: '#highlights', label: 'See it in Highlights' },
  },
  {
    group: 'Internal control and audit',
    skills: [
      { name: 'Risk-based audit planning', note: 'Developing and implementing the annual Internal Audit Work Plan.', logo: 'icab' },
      { name: 'Daily pre-audit', note: 'Checking revenue, procurement, expenditure, payroll, advances, deposits and payables against controls.', logo: 'icab' },
      { name: 'Post-audit of bank reconciliation, fixed assets and inventory', note: 'Monthly and annual audits, including regional offices.', logo: 'icab' },
      { name: 'Petty cash and payables review', note: 'Surprise cash verification, and daily checks of accounts payable.', logo: 'icab' },
      { name: 'Procurement compliance (tender/RFQ)', note: 'Procurement compliance reviews, and quotation evaluation for management committees.', logo: 'icab' },
      { name: 'Budgetary control review', note: 'Monthly and annual audits of budgetary controls.', logo: 'icab' },
      { name: 'Variance and root cause analysis', note: 'Cost variance analysis on publication and study material operations.', logo: 'icab' },
      { name: 'Audit reporting', note: 'Preparing risk-based audit reports and sharing the findings with department heads.', logo: 'icab' },
      { name: 'Remediation follow-up', note: 'Monitoring how management carries out the agreed corrective actions.', logo: 'icab' },
    ],
    proof: { href: '#highlights', label: 'See it in Highlights' },
  },
  {
    group: 'Finance and controllership',
    skills: [
      { name: 'Planning, budgeting and reporting', note: 'Built on an MBA and a BBA in Finance from the University of Dhaka.', logo: 'du' },
      { name: 'IFRS, ISA and Code of Ethics', note: 'Two IAS and IFRS masterclasses with DRC, ICAB, including IFRS 15 and IFRS 18.', logo: 'icab' },
      { name: 'Tax and VAT compliance', note: 'Income tax planning, return preparation and VAT compliance as Managing Partner.', logo: 'intaxbd' },
      { name: 'Reconciliation', note: 'Bank, stock and asset reconciliations, with physical verification.', logo: 'icab' },
      { name: 'Financial and data analysis', note: 'Certified in Advanced Excel for data analysis, reporting and AI-assisted productivity.', logo: 'icab' },
    ],
    proof: { href: '#intaxbd', label: 'See it at INTAXBD' },
  },
  {
    group: 'Regulatory framework',
    skills: [
      { name: 'Companies Act', note: 'How companies in Bangladesh are formed, run, audited and wound up.' },
      { name: 'BSEC guidelines', note: 'Rules for listed companies from the Bangladesh Securities and Exchange Commission.' },
      { name: 'Financial Reporting Act', note: 'Standards and oversight for financial reporting and auditing in Bangladesh.' },
      { name: 'Labour Act', note: 'Employment terms, wages, working hours and workplace safety.' },
    ],
    proof: { href: '#experience', label: 'See it in Experience' },
  },
  {
    group: 'Leadership',
    skills: [
      { name: 'Stakeholder management', note: 'Liaison between firm partners, legal counsel and teams inside the Institute.', logo: 'icab' },
      { name: 'Cross-functional coordination', note: 'Member Secretary of management committees for investigation, reconciliation and disposal.', logo: 'icab' },
      { name: 'Team training and development', note: 'Trained and onboarded 1,000+ agents, merchants and sales staff.', logo: 'bkash' },
      { name: 'Deadline management', note: 'Daily pre-audits running alongside monthly and annual audits.', logo: 'icab' },
    ],
    proof: { href: '#experience', label: 'See it in Experience' },
  },
];
