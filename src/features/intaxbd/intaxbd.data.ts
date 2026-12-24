// Every fact here is taken from intaxbd.com (read 23 December 2026).
// It gives the length of the role, not a start date. Raise `tenure` by hand when it changes.
export const intaxbd = {
  name: 'INTAXBD',
  url: 'https://intaxbd.com/',
  facebook: 'https://www.facebook.com/intaxbd',
  role: 'Managing Partner',
  tenure: 'for over five years',
  intro:
    'INTAXBD simplifies tax for individuals, small businesses and companies in Bangladesh. One team of CA professionals, Income Tax Practitioners, income tax lawyers and qualified accountants covers tax, VAT, regulatory compliance and company affairs.',
  practice:
    'My practice covers personal and corporate income tax planning, return preparation, tax and VAT compliance, and corporate regulatory services, including filings with the Registrar of Joint Stock Companies and Firms (RJSC).',
  link: 'The discipline is the same on both sides: check the figures, confirm them, then file in line with the law.',
  figures: [
    { value: 500, suffix: '+', label: 'individuals and businesses filed for' },
    { value: 48, suffix: ' hours', label: 'to prepare a return once documents arrive' },
  ],
  source: 'Figures as published on intaxbd.com.',
  services: [
    { title: 'Tax returns', items: ['Salaried employees and professionals', 'Non-resident Bangladeshis', 'Proprietorships and partnerships', 'Companies'] },
    { title: 'Tax advisory', items: ['Tax and rebate planning', 'Freelancer income tax', 'Investment and asset disclosure', 'Tax certificate support', 'Tax due diligence and review'] },
    { title: 'VAT and company compliance', items: ['Company registration', 'RJSC return', 'VAT return', 'WHT and VAT computation and return'] },
    { title: 'Accounting and finance', items: ['Accounting and bookkeeping', 'Financial statements preparation', 'Payroll management', 'Business and asset valuation'] },
    { title: 'Audit, controls and training', items: ['Internal audit and process development', 'Internal control outsourcing', 'SOP development', 'Training on tax, VAT and regulatory compliance'] },
  ],
  steps: ['Get in touch', 'Send documents', 'Review and calculate', 'Confirm the figures', 'Submit to the NBR', 'Support after filing'],
};
