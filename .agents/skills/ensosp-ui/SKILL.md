---
name: ensosp-ui
description: Concevoir et vérifier les interfaces ENSOSP pour la consultation publique, les signalements terrain et l’administration du magasin.
---

# Interface ENSOSP

Utiliser cette skill pour une modification visuelle ou ergonomique de l’application. Lire les composants concernés avant de changer leur présentation. Les autorisations de l’utilisateur et AGENTS.md définissent le périmètre de livraison.

## Identité

- Réutiliser les variables de `src/theme.css` : marine pour la structure, fond clair, rouge pour le signalement, vert pour le succès et orange pour une attention.
- Conserver exactement la palette dans `src/centers.js`. Utiliser ses helpers ; afficher toujours le nom du centre avec la couleur.
- Préférer une hiérarchie claire et des surfaces sobres. Espacements de 8, 16, 24 ou 32 px. Une action dominante par section.
- Réutiliser les composants communs avant d’ajouter des règles propres à une page. Aucun changement de framework nécessaire pour une retouche UI.

## Parcours

- Public : consultation et signalement sans compte. Centre puis engin, matériel, problème, transmission. Le lien du suivi administrateur ne remplace jamais le formulaire public.
- Préserver les données saisies lors d’une erreur et demander confirmation avant de les effacer par changement de centre/engin. Ne pas stocker de coordonnées dans un reçu public.
- L’envoi montre un état d’attente visible, bloque les doubles clics et conserve le même identifiant lors d’une reprise.
- Le succès affiche la confirmation verte, sa référence, le centre et l’engin, avec focus du titre et retour visible au début. Ne pas remplacer ce reçu par une notification éphémère.
- Administrateur : distinguer traitement du dossier et notification mail. « Envoyé » signifie accepté par le service d’envoi, pas réception en boîte garantie.
- QR : proposer l’entrée commune inventaires + signalement et une option de signalement direct. Utiliser les fragments attendus par l’inventaire et les paramètres attendus par le formulaire. Invalider un QR affiché dès que sa configuration change.

## Contenu et accessibilité

- Français clair, verbes d’action, champs facultatifs identifiés. Donner une action utile en cas d’erreur ; garder les migrations et détails techniques dans la documentation.
- Champs mobiles à 16 px minimum, actions principales à 48 px minimum, focus clavier visible. Ne pas coder une information uniquement par couleur.
- Labels associés, titres hiérarchisés, états d’attente/erreur/succès accessibles. Respecter `prefers-reduced-motion`.
- Vérifier les états chargement, vide, erreur et succès, ainsi que l’absence de débordement horizontal.

## Vérification et livraison

- Exécuter `npm test` et `npm run build`.
- Tester les parcours modifiés avec Playwright à 360, 390, 768 et 1440 px, avec des services simulés. Ne pas envoyer de vrai signalement ou courriel pour un test visuel.
- Contrôler les contrastes et les erreurs détectables par axe-core. Relire au moins une capture mobile et une capture bureau.
- Documenter les limites : simulation, écrans réellement testés, accès administrateur réel et Safari/lecteurs d’écran si non vérifiés.
- Livrer sur develop selon AGENTS.md ; ne pas annoncer un déploiement ou une conformité complète à partir d’un build local.

## Vue magasin

- Styles privés dans `src/store.css` ; ne pas répercuter la densité du tableau sur les formulaires publics.
- Recherches rapide et principale synchronisées, une seule sélection pour lignes, compteurs et graphiques. Les mots se combinent sans imposer leur ordre.
- L’affichage progressif du tableau ne limite jamais le périmètre des indicateurs. Le compteur précise lignes affichées et total filtré.
- Les actions de lecture restent accessibles aux lecteurs ; correction et retrait restent administrateurs. Conserver le motif et la confirmation du retrait du catalogue.
- Distinguer une disponibilité exacte de 100 % d’un arrondi ; conserver les quantités disponibles visibles.
- Analyses et historiques repliables, avec accès par la navigation ; messages d’opération visibles même lorsqu’on travaille en bas de page.
