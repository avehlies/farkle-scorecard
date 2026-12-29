export const formatPoints = (n: number): string => n.toLocaleString('en-US');

/** Reads a whole number, allowing commas and spaces. Anything else is NaN. */
export const parsePoints = (text: string): number =>
  /^[\d,\s]*\d[\d,\s]*$/.test(text) ? Number(text.replace(/\D/g, '')) : NaN;
