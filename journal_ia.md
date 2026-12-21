# Journal IA · TP 6

Ce rendu a été fait avec l'aide de Claude (Anthropic).
| Étape | Demande à l'IA | Ce que j'ai gardé | Ce que j'ai vérifié ou corrigé |
|---|---|---|---|
| Notebook, partie 1 | Remplir le tableau des lecteurs | Les trois lecteurs et leurs décisions | Comparé avec Claude à la commande de la bibliothèque (partie 1) : chaque décision renvoie à l'un des 5 usages demandés (achats et dons, fréquentation, rayons, recherche, catalogue) |
| Notebook, partie 2 | Calculer les 10 constats à partir des tables | Le code de chaque constat | La cellule de vérification affiche **10 fois OK**. Le constat 3 donnait « 325 livres » au lieu de 425 (79 + 90 + 133 + 80 + 43) : corrigé |
| Notebook, incohérences | Expliquer les trois totaux de prêts | Les explications 2 942 / 2 796 / 2 769 | J'ai vérifié que l'écart par catégorie existe chaque année (71, 49, 26) : ce n'est donc pas un seul mois mal saisi |
| Site, chemin B | Écrire le tableau de bord React + D3 (7 pages) | La structure : état unique dans `app.js`, pages qui lisent l'état | Tests : captures à 1 280 px et à 360 px ; débordement corrigé à 360 px (petits multiples de la page 3, formulaire de recherche) |
| Recherche | Réécrire `normaliser()` en JavaScript | La fonction et ses 6 cas de test | Testé dans le navigateur : `كريستى اجاثا` → 37 résultats Agatha Christie ; `الايام طه حسين` → 4 ; `810.12` → 1 ; `840.10` → 1 (pas 840.1) |
| Chiffres en arabe | Format des nombres | L'espace fine U+202F pour les milliers | Les pourcentages s'affichaient mal dans les phrases arabes : ajout d'isolants bidi (U+2066…U+2069) |
| Mise à jour | Tester la chaîne avec un `books.csv` modifié | Le test (200 lignes supprimées) | Tout suit sans retouche : 3 847 exemplaires, 137 fiches. Les titres-phrases sont calculés, aucun chiffre n'est tapé à la main |
| Pages 2 et 3 | Titres-phrases | Les titres calculés | Le total des catégories (4 044) diffère du catalogue (4 047) : j'ai ajouté une note au lieu de cacher l'écart |
| Vérification avant rendu | Vérifier si le dossier est complet par rapport à la liste du rendu du guide ; relancer le test de mise à jour | La liste des éléments manquants | Test refait par Claude sur une copie, 200 autres lignes supprimées au hasard : `prep.py` produit 3 847 exemplaires et 135 fiches à vérifier, sans erreur ; aucun chiffre n'est écrit en dur dans `site/js/` |

**Ce que je dois encore faire moi-même :** la maquette papier validée par l'enseignante ; le test croisé et le test avec une personne extérieure (le tableau de la partie 5 du notebook est encore vide) ; la publication sur GitHub Pages ; la copie du logo dans `site/img/logo.png`.
