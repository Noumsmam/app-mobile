export function formatAriary(montant : number) : string {
  return new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(Number(montant)) + ' Ar';
}