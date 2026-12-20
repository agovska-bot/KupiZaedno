export function formatInt(value: number): string {
  return Math.round(value)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function formatMkd(value: number, decimals = 1): string {
  const fixed = value.toFixed(decimals);
  const [intPart, decPart] = fixed.split('.');
  const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  if (decimals === 0 || !decPart) {
    return `${formattedInt} ден.`;
  }
  return `${formattedInt},${decPart} ден.`;
}

export function formatMkdSmart(value: number): string {
  const rounded = Math.round(value * 10) / 10;
  const isWhole = Math.abs(rounded - Math.round(rounded)) < 0.001;
  return formatMkd(rounded, isWhole ? 0 : 1);
}

export function formatPriceDecimal(value: number): string {
  const [intPart, decPart] = value.toFixed(1).split('.');
  const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${formattedInt},${decPart}`;
}

export function formatDiscountPercent(regularPrice: number, buyerPrice: number): number {
  if (regularPrice <= 0) return 0;
  return Math.round(((regularPrice - buyerPrice) / regularPrice) * 100);
}

export function formatShortDate(iso: string): string {
  try {
    const d = new Date(iso);
    const day = d.getDate().toString().padStart(2, '0');
    const month = (d.getMonth() + 1).toString().padStart(2, '0');
    const year = d.getFullYear();
    return `${day}.${month}.${year}`;
  } catch {
    return iso;
  }
}

export function formatDateTime(iso: string): string {
  try {
    const d = new Date(iso);
    const day = d.getDate().toString().padStart(2, '0');
    const month = (d.getMonth() + 1).toString().padStart(2, '0');
    const hours = d.getHours().toString().padStart(2, '0');
    const minutes = d.getMinutes().toString().padStart(2, '0');
    return `${day}.${month} · ${hours}:${minutes}`;
  } catch {
    return iso;
  }
}
