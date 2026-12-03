import { ref, computed } from 'vue';
import type { PanierLigne, Panier } from '@/types/flash';
import { useUser } from './useUser';
import { formatDate } from '@/utils/format';

const panierLignes = ref<PanierLigne[]>([]);
const panier = ref<Panier | null>(null);

export function usePanier() {
  const { user } = useUser();

  panier.value = {
    id: 1,
    user: user.value!,
    date: formatDate(Date.now().toString()),
  };

  function ajouterAuPanier(ligne: PanierLigne) {
    const index = panierLignes.value.findIndex(
      (l) => l.jeu.id === ligne.jeu.id
    );
    if (index !== -1) {
      panierLignes.value[index].quantite += 1;
      panierLignes.value[index].prixTotal = (
        Number(panierLignes.value[index].prixTotal) +
        Number(ligne.prixTotal)
      ).toFixed(2);
    } else {
      panierLignes.value.push(ligne);
    }
  }

  function reduireQuantite(ligne: PanierLigne) {
    const index = panierLignes.value.findIndex(
      (l) => l.jeu.id === ligne.jeu.id
    );
    if (index !== -1) {
      const ligneExistante = panierLignes.value[index];
      ligneExistante.quantite -= 1;
      if (ligneExistante.quantite <= 0) {
        panierLignes.value.splice(index, 1);
      } else {
        ligneExistante.prixTotal = (
          Number(ligneExistante.jeu.prix) * ligneExistante.quantite
        ).toFixed(2);
      }
    }
  }

  function viderPanier() {
    panierLignes.value = [];
  }

  const nombreArticles = computed(() => /* TODO : somme des quantités */ {
    return panierLignes.value.reduce((acc, ligne) => acc + ligne.quantite, 0);
  });

  const total = computed(() => /* TODO : somme des prix × quantités */ {
    return panierLignes.value.reduce((acc, ligne) => acc + Number(ligne.jeu.prix) * ligne.quantite, 0);
  });

  return {
    panierLignes,
    ajouterAuPanier,
    nombreArticles,
    reduireQuantite,
    panier,
    total,
    viderPanier,
  };
}