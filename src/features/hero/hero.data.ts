export const hero = {
  name: 'Md. Reyad Chowdhury',
  headline: 'Internal Control, Compliance and Finance Professional',
  card: 'Finance, compliance and tax',
  intro:
    'I find control weaknesses, assess operational risk and turn audit findings into practical recommendations.',
  roles: [
    { title: 'Head of Internal Control & Compliance', place: 'ICAB', logo: 'icab', href: '#experience' },
    { title: 'Managing Partner', place: 'INTAXBD', logo: 'intaxbd', href: '#intaxbd' },
    { title: 'CA candidate, 12 of 17 papers completed', place: 'ICAB', logo: 'icab', href: '#credentials' },
    { title: 'MBA and BBA in Finance', place: 'University of Dhaka', logo: 'du', href: '#credentials' },
  ] as const,
  // Two sizes of the same photo, in public/.
  photo: { src: '/reyad-chowdhury.webp', small: '/reyad-chowdhury-small.webp', width: 1024, height: 1050 },
};
