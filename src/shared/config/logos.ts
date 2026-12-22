// Files are in public/logos, large enough to stay sharp on high-density screens.
// `full` logos have their own background, so they fill the tile without a white border.
export const logos = {
  icab: { src: '/logos/icab.webp', width: 480, height: 480, name: 'ICAB', full: true },
  intaxbd: { src: '/logos/intaxbd.webp', width: 880, height: 273, name: 'INTAXBD' },
  du: { src: '/logos/du.webp', width: 379, height: 480, name: 'University of Dhaka' },
  ndc: { src: '/logos/ndc.webp', width: 454, height: 480, name: 'Notre Dame College, Dhaka' },
  ak: { src: '/logos/ak.webp', width: 480, height: 480, name: 'A. K. High School' },
  bkash: { src: '/logos/bkash.webp', width: 1050, height: 480, name: 'bKash' },
} as const;
export type LogoId = keyof typeof logos;
