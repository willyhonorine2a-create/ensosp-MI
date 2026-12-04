# Audit de l’application ENSOSP — 4 décembre 2026

## Périmètre et méthode

Révision examinée : `bb98c58` (même commit annoncé par GitHub pour `develop` et `main` au début de la revue), avec le correctif de confirmation préparé sur `develop`.

Revue des quatre interfaces : magasin `/`, inventaires publics `/inventaire/`, déclaration `/signalement/`, suivi administrateur `/signalements/`. Lecture des composants, styles, migrations et traitements des signalements. Tests locaux en navigateur Chromium aux largeurs 360, 390, 768 et 1440 px, avec des données et réponses Supabase simulées ; vérification automatisée d’accessibilité avec axe-core. Aucun signalement réel ni courriel de test envoyé.

Limites : pas d’accès administrateur réel, de consultation des secrets, ni de vérification des paramètres actifs Supabase/Vercel/Gmail. Les parcours administrateurs connectés sont examinés dans le code ; le navigateur vérifie leurs écrans de connexion. Cette revue ne constitue ni une certification RGAA/WCAG, ni un audit de sécurité exhaustif, ni une validation de délivrabilité du courrier. Safari/iOS, TalkBack et VoiceOver restent à vérifier sur appareils réels.

## Priorités

| Priorité | Constat et preuve | Effet pour les utilisateurs | Action | État |
|---|---|---|---|---|
| P0 | `report-app.js` masquait le formulaire et donnait le focus à un panneau situé avant le formulaire, sans défilement explicite. Le panneau restait visuellement similaire aux autres sections. | Sur téléphone, incertitude sur la prise en compte et répétition de la démarche signalée par le terrain. | Écran de confirmation distinct, coche + texte, référence, retour en haut, focus du titre et consigne de ne pas renvoyer. | Corrigé dans cette livraison, à vérifier sur les téléphones concernés. |
| P0 | Le texte du bouton était le principal indicateur pendant une requête pouvant durer 45 secondes. | L’attente peut être confondue avec un blocage. | Bandeau d’envoi fixe, annoncé aux technologies d’assistance, champs et bouton bloqués pendant l’envoi. | Corrigé. |
| P0 | Un formulaire masqué pouvait encore être soumis par programmation après succès ; la protection existante concernait l’envoi en cours. | Risque de relance inutile dans le même écran. | Verrou après succès, conservé jusqu’à l’ouverture volontaire d’un nouveau formulaire. Même identifiant lors d’une reprise après erreur. | Corrigé et testé. |
| P1 | `theme.css` définit les champs à 14 px. | Risque de zoom automatique à la saisie sur iPhone, confort de lecture moindre. | Champs à 16 px sur les petits écrans. | Corrigé ; comportement iPhone réel à valider. |
| P1 | `inventory-app.js` utilise un fragment `#centre=…&engin=…`, alors que `reports-admin.js` fabrique des paramètres `?centre=…&engin=…` pour le formulaire. Le QR administrateur propose le formulaire seul par défaut. | Deux logiques de lien et possibilité de produire un QR différent du point d’entrée public choisi. | Générateur avec choix explicite « Inventaires et signalement » ou « Signalement direct », liens construits selon la destination, aperçu du lien et domaine durable. | À réaliser ; le QR déjà imprimé vers `/inventaire/` reste utilisable. |
| P1 | Le formulaire remplace toute sa liste de matériel à chaque changement d’engin. Protection existante uniquement si la description est renseignée. | Une sélection sans description peut disparaître sans avertissement. | Détecter toute saisie modifiée ; conserver le brouillon uniquement pendant la session si utile, avec effacement après succès. | À réaliser. |
| P1 | L’identifiant de requête est créé au chargement de la page. L’idempotence serveur protège le même identifiant, pas un nouveau scan. | Une personne peut recommencer toute la démarche après rechargement et créer un second signalement. | Évaluer un reçu de session sans coordonnées, avec date/engin et bouton explicite « Nouveau signalement ». Ne pas fusionner automatiquement deux incidents simplement similaires. | À concevoir après retour terrain sur le correctif. |
| P1 | L’administrateur modifie la dotation via un textarea « quantité ; désignation » dans `inventory-repository.js`. | Syntaxe fragile et effort élevé pour corriger une seule ligne. | Éditeur avec une ligne par matériel : désignation + quantité, validation locale et motif global d’enregistrement ; conserver contrôle de révision et historique. | À réaliser. |
| P1 | Le suivi affiche l’état mail dans le détail, pas dans la liste (`reports-admin.js`). | Les notifications en attente/échec sont difficiles à repérer. | Badges distincts « traitement » et « notification », filtre des échecs et indicateur du nombre en attente. | À réaliser. |
| P2 | Le tableau de bord présente six indicateurs, répartitions, graphiques et historiques sur un même écran. | Parcours dense pour une tâche courante. | Mettre recherche et stock au premier plan sur mobile ; déplacer les historiques dans des sections repliables ou vues dédiées. | Proposition à prototyper. |
| P2 | Styles communs répartis entre `style.css`, `theme.css` et CSS de page ; HTML et JS souvent condensés. | Risque de différences visuelles et coût de maintenance. | Centraliser progressivement boutons, champs, messages, panneaux et espacements en composants/styles partagés. | À réaliser progressivement. |
| P2 | Des messages publics exposent du vocabulaire technique, par exemple migrations 025/026 dans l’écran de suivi. | Action attendue peu claire pour un agent métier. | Message métier avec action (« Actualiser », « Contacter l’administrateur ») ; détails techniques dans la documentation ou les journaux. | À réaliser. |

## Direction visuelle recommandée

Conserver l’identité existante : bleu marine pour la structure, fond clair, rouge pour l’action de signalement et couleurs des centres déjà définies. Ajouter un vert réservé à la confirmation et un orange pour l’attention. La couleur accompagne toujours un texte ou une icône.

Pour le terrain : une page orientée vers deux actions « Consulter un inventaire » et « Signaler un problème », sélection centre puis engin, formulaire court et confirmation occupant l’écran. Garder le centre et l’engin visibles dans le résumé. Éviter les notifications éphémères comme seule preuve de réception. Ne pas demander d’autorisation de notifications du navigateur pour simplement confirmer un envoi.

Pour les administrateurs : listes filtrables, statut du dossier distinct de celui du courrier, résumé de l’incident avant les détails, actions principales proches des informations concernées, confirmations visibles après chaque enregistrement. Préserver la séparation des accès publics et administrateurs.

Règles UI proposées : corps de texte et saisie mobile à 16 px, commandes principales de 48 px minimum, une action dominante par section, échelle d’espacement cohérente (8/16/24/32 px), focus clavier visible, états chargement/vide/erreur/succès systématiques, messages d’erreur près de l’action, animations compatibles avec la préférence de réduction des mouvements. Garder une hiérarchie compacte plutôt que multiplier les grands panneaux décoratifs.

## Skills et outillage

Les skills effectivement disponibles dans cette session sont Cloud Runtime, Cloud Desktop et Cloud Environment Onboarding. Aucun skill dédié au design UI/UX n’est disponible. Cloud Runtime a été utilisé pour la reprise du dépôt et les vérifications de l’environnement. Cloud Desktop convient à une séance de revue interactive dans le navigateur partagé ; il ne remplace pas un cadre de conception.

Recommandation : formaliser une skill locale `ensosp-ui` lors d’une prochaine phase de conception, comprenant la palette des centres, les composants communs, les parcours publics/admin, les règles de contenu en français, les critères d’accessibilité et une liste de vérifications mobiles. Cette skill serait une convention du projet, pas une dépendance d’exécution. Aucun nouveau plugin n’a été installé.

La pile actuelle JavaScript + CSS suffit pour ces améliorations. Une migration vers React ou une bibliothèque complète de composants n’est pas nécessaire pour résoudre les problèmes observés. Playwright et axe-core servent à contrôler les comportements et certaines erreurs d’accessibilité ; les tests avec des utilisateurs et lecteurs d’écran restent nécessaires.

## Fiabilité et accès

Points existants à conserver : inventaires publics en lecture, modifications protégées par contrôle administrateur et RLS, historique des changements d’affectation, révision optimiste, traitement des signalements côté serveur, quotas, destinataire de courrier fixé et enregistrement indépendant de l’envoi mail. Les tests PostgreSQL locaux vérifient notamment les droits et les conflits de révision.

La confirmation publique signifie que le signalement est enregistré et consultable par le magasin. Elle ne doit pas annoncer que l’incident est résolu ou que le courriel est arrivé dans la boîte du destinataire. Une réponse Gmail acceptée ne prouve pas sa réception finale.

Contrôles d’exploitation à confirmer dans les consoles : domaine public stable, origine autorisée correspondante, fonction Edge déployée, mécanisme de reprise des mails en échec, suivi des quotas Gmail et procédure de vérification de la quarantaine ENSOSP. Leur configuration réelle n’a pas été inspectée pendant cette revue.

## Plan de mise en œuvre

1. Livrer le correctif de confirmation en preview et le faire essayer sur les téléphones terrain : succès, attente, réseau coupé puis reprise, puis nouveau signalement volontaire. Pas de SQL ni de redéploiement Edge nécessaire pour ce correctif frontal.
2. Harmoniser le point d’entrée QR et les liens ; traiter les anomalies d’accessibilité relevées ci-dessous ; améliorer la sélection et la protection des saisies.
3. Concevoir l’éditeur de ligne d’inventaire et la vue de suivi des notifications administrateur.
4. Consolider la charte UI et simplifier le tableau de bord avec une maquette vérifiée sur mobile avant généralisation.

## Résultats des vérifications

- `npm test` : 46 tests réussis, aucun échec.
- `npm run build` : réussi.
- Chromium/Playwright : scénarios rejoués à 360, 390, 768 et 1440 px. Envoi différé simulé, erreur HTTP 503 puis reprise, conservation des champs et de l’identifiant de requête, double soumission pendant l’attente et après succès, affichage de la référence, focus sur le titre et défilement à zéro : vérifications réussies.
- Les quatre pages et la fiche FPT 18 ne débordent pas horizontalement dans ces essais.
- axe-core avant correction des contrastes : 13 éléments signalés sur la liste des engins, 4 sur la fiche et 1 sur la connexion magasin, sur les données simulées examinées. Les éléments concernés étaient le compteur, les sigles d’engins sans photo, les métadonnées/légendes, le pied de page et le message de connexion.
- Après assombrissement de ces textes, axe-core ne relève aucune violation sur les six états examinés (formulaire, reçu, liste d’engins, fiche FPT 18, connexion du suivi et connexion magasin), aux quatre largeurs testées. Ce résultat automatique ne couvre pas tous les états de l’application et ne vaut pas conformité globale.

Les contrastes ont été corrigés dans les styles communs, sans changer les couleurs des centres. La capture du reçu a également été relue visuellement.

## Livraison du correctif

Modification exclusivement frontale : HTML/CSS/JavaScript et documentation. Aucun changement de schéma Supabase, de secret, de fonction Edge ou de destinataire mail. Le déploiement du frontal est nécessaire pour que les personnels voient le nouveau reçu. Aucune mise en production n’est effectuée par cette livraison.
