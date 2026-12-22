import type { LogoId } from '../../shared/config/logos';

export const credentials = {
  ca: { title: 'Chartered Accountancy, ICAB', completed: 12, total: 17 },
  education: [
    { award: 'MBA in Finance', institution: 'University of Dhaka', logo: 'du' as LogoId, year: '2017', result: 'CGPA 3.46/4.00' },
    { award: 'BBA in Finance', institution: 'University of Dhaka', logo: 'du' as LogoId, year: '2016', result: 'CGPA 3.13/4.00' },
    { award: 'HSC, Business Studies', institution: 'Notre Dame College, Dhaka', logo: 'ndc' as LogoId, year: '2012', result: 'GPA 5.00/5.00' },
    { award: 'SSC, Business Studies', institution: 'A. K. High School', logo: 'ak' as LogoId, year: '2010', result: 'GPA 5.00/5.00' },
  ],
  certifications: [
    { name: 'Advanced Excel for Data Analysis, Reporting & AI-assisted Productivity', issuer: 'ICAB' },
    { name: 'Anti-Money Laundering and Combating the Financing of Terrorism (AML & CFT)', issuer: 'bKash Ltd.' },
    { name: 'IAS & IFRS Masterclass: IFRS 15, IAS 23, IAS 12, IAS 10', issuer: 'DRC, ICAB' },
    { name: 'Tax Changes through Finance Act 2026', issuer: 'DRC, ICAB' },
    { name: 'IAS & IFRS Masterclass: IFRS 18, IAS 37, IAS 38, IAS 16, IAS 40', issuer: 'DRC, ICAB' },
  ],
  achievements: [
    'Certificate of Appreciation for outstanding performance and contribution to institutional governance at ICAB',
    'Ranked 15th, Medha Talent Pool, SSC 2010, Dhaka Board',
    'Perfect Attendance Certificate, Notre Dame College',
  ],
  languages: ['Bangla (native)', 'English (full professional proficiency)'],
};
