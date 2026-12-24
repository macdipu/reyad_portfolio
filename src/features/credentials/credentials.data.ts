import type { LogoId } from '../../shared/config/logos';

export const credentials = {
  ca: { title: 'Chartered Accountancy, ICAB', completed: 12, total: 17 },
  education: [
    { award: 'Master of Business Administration (MBA)', major: 'Finance', institution: 'University of Dhaka', logo: 'du' as LogoId, year: '2017' },
    { award: 'Bachelor of Business Administration (BBA)', major: 'Finance', institution: 'University of Dhaka', logo: 'du' as LogoId, year: '2016' },
    { award: 'Higher Secondary Certificate (HSC)', major: 'Business Studies', institution: 'Notre Dame College', logo: 'ndc' as LogoId, year: '2012' },
    { award: 'Secondary School Certificate (SSC)', major: 'Business Studies', institution: 'A. K. High School', logo: 'ak' as LogoId, year: '2010' },
  ],
  certifications: [
    { name: 'Advanced Excel', topics: ['Data analysis', 'Reporting', 'AI-assisted productivity'], issuer: 'ICAB', logo: 'icab' as LogoId },
    { name: 'Anti-Money Laundering and Combating the Financing of Terrorism', topics: ['AML', 'CFT'], issuer: 'bKash Ltd.', logo: 'bkash' as LogoId },
    { name: 'IAS & IFRS Masterclass', topics: ['IFRS 15', 'IAS 23', 'IAS 12', 'IAS 10'], issuer: 'DRC, ICAB', logo: 'icab' as LogoId },
    { name: 'IAS & IFRS Masterclass', topics: ['IFRS 18', 'IAS 37', 'IAS 38', 'IAS 16', 'IAS 40'], issuer: 'DRC, ICAB', logo: 'icab' as LogoId },
    { name: 'Tax Changes through Finance Act 2026', topics: [], issuer: 'DRC, ICAB', logo: 'icab' as LogoId },
  ],
  achievements: [
    { mark: 'icab' as const, title: 'Certificate of Appreciation', detail: 'For outstanding performance and contribution to institutional governance at ICAB' },
    { mark: '15th' as const, title: 'Ranked 15th, Medha Talent Pool', detail: 'SSC 2010, Dhaka Board' },
    { mark: 'ndc' as const, title: 'Perfect Attendance Certificate', detail: 'Notre Dame College' },
  ],
  languages: [
    { name: 'Bangla', level: 'Native' },
    { name: 'English', level: 'Full professional proficiency' },
  ],
};
