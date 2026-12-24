import type { LogoId } from '../../shared/config/logos';

// `picture` names a drawing in Drawing.astro. `logos` shows where the work was done.
export const highlights = [
  {
    title: 'Risk-based internal audit',
    text: 'Developing and implementing the annual audit plan as ICAB’s sole internal audit professional.',
    picture: 'risk',
    logos: ['icab'] as LogoId[],
  },
  {
    title: 'Publication operations audit',
    text: 'End-to-end review covering procurement, printing, inventory and sales, with stock reconciliation and cost variance analysis.',
    picture: 'chain',
    logos: ['icab'] as LogoId[],
  },
  {
    title: 'Daily pre-audit',
    text: 'Checking revenue, procurement, expenditure, payroll, advances, deposits and payables against financial controls and approval procedures.',
    picture: 'checks',
    logos: ['icab'] as LogoId[],
  },
  {
    title: 'Tax and VAT compliance',
    text: 'Reviewing compliance with tax and VAT laws at ICAB. At INTAXBD, a practice covering income tax planning, returns, VAT and RJSC filings.',
    picture: 'forms',
    logos: ['icab', 'intaxbd'] as LogoId[],
  },
  {
    title: 'Post-audit of reconciliations, assets and inventory',
    text: 'Monthly and annual audits of bank reconciliations, fixed assets and inventory, including regional offices.',
    picture: 'match',
    logos: ['icab'] as LogoId[],
  },
  {
    title: 'Procurement compliance',
    text: 'Procurement compliance reviews for tenders and RFQs, and quotation evaluation for management committees.',
    picture: 'quotes',
    logos: ['icab'] as LogoId[],
  },
  {
    title: 'Budgetary control review',
    text: 'Monthly and annual audits of budgetary controls.',
    picture: 'budget',
    logos: ['icab'] as LogoId[],
  },
  {
    title: 'Variance and root cause analysis',
    text: 'Cost variance analysis on publication and study material operations.',
    picture: 'cause',
    logos: ['icab'] as LogoId[],
  },
  {
    title: 'Audit reporting',
    text: 'Preparing risk-based audit reports and sharing the findings with department heads.',
    picture: 'report',
    logos: ['icab'] as LogoId[],
  },
  {
    title: 'Control weaknesses and remediation follow-up',
    text: 'Identifying control weaknesses and potential fraud risks, presenting findings to the Audit Committee and monitoring agreed corrective actions.',
    picture: 'loop',
    logos: ['icab'] as LogoId[],
  },
  {
    title: 'Commercial operations and distribution, bKash',
    text: 'Expanded the agent and merchant network through territory growth strategies, regular market visits and 50+ marketing and operational campaigns.',
    picture: 'network',
    logos: ['bkash'] as LogoId[],
  },
  {
    title: 'Field training, bKash',
    text: 'Trained and onboarded 1,000+ agents, merchants and sales staff on company policy, compliance and operating procedures.',
    picture: 'people',
    logos: ['bkash'] as LogoId[],
  },
];
