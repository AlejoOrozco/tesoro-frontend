export function stockCopy(stock: number): string {
  if (stock <= 0) return "Agotado";
  if (stock === 1) return "1 disponible";
  return `${stock} disponibles`;
}
