/** Minutos em texto curto: 45 → "45 min", 60 → "1h", 70 → "1h10". */
export function h(min: number): string {
  const m = Math.max(0, Math.round(min));
  if (m < 60) return `${m} min`;
  const horas = Math.floor(m / 60);
  const resto = m % 60;
  return resto === 0 ? `${horas}h` : `${horas}h${String(resto).padStart(2, '0')}`;
}

/** Janela de horário no tom do app: "21:30 às 7:00". */
export function janela(inicio: string, fim: string, conector: string): string {
  return `${inicio} ${conector} ${fim}`;
}

/** Dia local "AAAA-MM-DD", o mesmo formato que o celular do filho manda. */
export function chaveDia(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
