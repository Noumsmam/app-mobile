import { ref } from 'vue';
import type { PanierLigne } from '@/types/flash';

const panierLignes = ref<PanierLigne[]>([]);

export function usePanier() {
  function ajouterAuPanier(ligne: PanierLigne) {
    const index = panierLignes.value.findIndex(
      (l) => l.jeu.id === ligne.jeu.id
    );
    if (index !== -1) {
      panierLignes.value[index].quantite += ligne.quantite;
      panierLignes.value[index].prixTotal = (
        Number(panierLignes.value[index].prixTotal) +
        Number(ligne.prixTotal)
      ).toFixed(2);
    } else {
      panierLignes.value.push(ligne);
    }
  }

  return {
    panierLignes,
    ajouterAuPanier,
  };
}