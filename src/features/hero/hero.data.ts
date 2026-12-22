export const hero = {
  name: 'Md. Reyad Chowdhury',
  headline: 'Internal Control, Compliance and Finance Professional',
  intro:
    'I find control weaknesses, assess operational risk and turn audit findings into practical recommendations.',
  roles: [
    { title: 'Assistant Director & Head of Internal Control and Compliance', place: 'ICAB', logo: 'icab', href: '#experience' },
    { title: 'Managing Partner', place: 'INTAXBD', logo: 'intaxbd', href: '#intaxbd' },
    { title: 'CA candidate, 12 of 17 papers completed', place: 'ICAB', logo: 'icab', href: '#credentials' },
    { title: 'Former employee, Territory Officer', place: 'bKash Limited', logo: 'bkash', href: '#experience' },
    { title: 'MBA and BBA in Finance', place: 'University of Dhaka', logo: 'du', href: '#credentials' },
    { title: 'Ex-Notredamian, HSC 2012', place: 'Notre Dame College', logo: 'ndc', href: '#credentials' },
  ] as const,
  // Two sizes of the same photo, in public/.
  photo: { src: '/reyad-chowdhury.webp', small: '/reyad-chowdhury-small.webp', width: 1024, height: 1050 },
};
