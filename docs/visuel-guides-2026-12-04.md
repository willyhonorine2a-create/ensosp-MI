# Nouvelle direction visuelle — Guides AP ENSOSP

Référence de départ : `4cae877`. Cette livraison applique les trois ajustements demandés par l’utilisateur après la refonte du magasin.

## Recherche et classement

La recherche rapide du haut est supprimée du HTML, du JavaScript et des styles. Une seule recherche reste disponible, au-dessus du tableau du matériel. La recherche multi-mots et les filtres sont conservés.

Toutes les références du magasin sont triées par désignation avant la limite d’affichage de 25. Le tri français ignore la casse et les accents et respecte l’ordre naturel des nombres : « Équipement 2 » précède « Équipement 10 ». Les égalités sont départagées par référence puis identifiant. Le tri reste appliqué après recherche ou filtrage ; il ne modifie ni les données source, ni les quantités, ni les historiques.

## Visuel

La capture fournie de l’application `https://guides-ap-ensosp.vercel.app/` constitue la référence visuelle : fond très clair, marine `#182456`, panneaux blancs bordés, rayons plus discrets, navigation horizontale et en-têtes de section en bandeau marine. Le chargement direct de cette adresse a été refusé par le proxy de l’environnement ; aucune inspection du site en ligne n’est annoncée.

Le magasin abandonne la colonne latérale au profit d’une page centrée et d’une navigation horizontale à sélection marine. Les pages publiques et le suivi des signalements partagent les mêmes couleurs générales, contours et typographie. Les actions de signalement public restent identifiables en rouge.

La palette spécifique des centres dans `src/centers.js` n’est pas modifiée. Les cartes et badges de centre conservent leurs couleurs et leur texte contrasté. Le reçu de signalement garde la coche et le panneau verts validés précédemment.

La charte est regroupée dans `src/guides.css`, chargé après les styles de base et ceux propres aux pages. La skill locale `ensosp-ui` est actualisée avec cette direction et la règle d’une recherche unique.

## Vérification

- Tests du projet, dont un nouveau test de tri sur plus de 25 références, accents, casse, nombres et filtre.
- Build du frontal.
- Parcours magasin simulés administrateur/lecteur aux largeurs 360, 390, 768 et 1440 px : absence de recherche haute/colonne latérale, navigation visible, tri sur les pages suivantes, recherche, filtres, fiches, états vide et erreur.
- Rejeu du parcours public : attente, erreur et reprise sans changement d’identifiant, confirmation verte, inventaires et connexion au suivi.
- Contrôles axe-core et relecture des captures mobiles et bureau.

Aucun stock réel n’est modifié, aucun courriel n’est envoyé. Les essais utilisent des données et services simulés. Safari/lecteurs d’écran réels et configuration de production ne sont pas inspectés.

## Livraison

Changements frontaux, skill et documentation sur `develop`. Aucun SQL, secret ni redéploiement de fonction Edge requis. La preview à examiner est celle du nouveau commit ; les anciennes adresses de déploiement restent sur leur ancienne version. Aucune mise en production effectuée.

Résultats : **49 tests réussis**, build réussi, huit parcours magasin validés (quatre largeurs × deux rôles), et aucun problème relevé par axe-core sur les états examinés. Le parcours public conserve également zéro violation détectée dans ces essais. Un contrôle des styles calculés dans le navigateur confirme les sept couleurs des centres. Ces résultats automatiques restent limités aux états et données simulés décrits ci-dessus.
