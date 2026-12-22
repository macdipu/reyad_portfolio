// Files are in public/logos. A. K. High School has none: no official file was found.
export const logos = {
  icab: { src: '/logos/icab.webp', width: 152, height: 176, name: 'ICAB' },
  intaxbd: { src: '/logos/intaxbd.webp', width: 880, height: 273, name: 'INTAXBD' },
  du: { src: '/logos/du.webp', width: 139, height: 176, name: 'University of Dhaka' },
  ndc: { src: '/logos/ndc.webp', width: 166, height: 176, name: 'Notre Dame College, Dhaka' },
  bkash: { src: '/logos/bkash.webp', width: 385, height: 176, name: 'bKash' },
} as const;
export type LogoId = keyof typeof logos;
