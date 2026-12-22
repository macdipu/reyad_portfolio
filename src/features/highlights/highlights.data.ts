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
    title: 'Reconciliations and surprise cash checks',
    text: 'Monthly and annual audits of bank reconciliations, fixed assets, inventory, budgetary controls and regional offices, including surprise cash verification.',
    picture: 'match',
    logos: ['icab'] as LogoId[],
  },
  {
    title: 'Control weaknesses and corrective action',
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
