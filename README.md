# Facturier

Petite application React pour saisir et imprimer des factures, factures proforma, devis et reçus de paiement.
Aucune base de données : seules les informations de l'entreprise sont gardées, dans le navigateur.

## Démarrer

```bash
npm install
npm run dev          # http://localhost:5173
```

## Construire

```bash
npm run build         # site statique dans dist/ (Netlify, Vercel, un serveur Nginx…)
npm run build:single  # un seul fichier HTML autonome dans dist-single/index.html
```

La version autonome s'ouvre par double-clic, sans serveur ni connexion internet (polices et logo inclus).

## Ce qui est enregistré

| Donnée | Où | Durée |
| --- | --- | --- |
| Infos entreprise (logo, coordonnées, RCCM, NIF, banque, signature, pied de page, valeurs par défaut, couleur) | `localStorage`, clé `facturier.entreprise.v1` | Jusqu'à effacement des données du navigateur |
| Client, lignes, totaux de la facture en cours | Mémoire de la page uniquement | Effacés à la fermeture ou à « Nouvelle facture » |

Onglet **Mon entreprise → Sauvegarde** : exporter / importer ces infos en JSON pour passer d'un navigateur à un autre.

## Imprimer ou faire un PDF

Bouton **Imprimer ou PDF** (ou Ctrl+P). Dans la fenêtre d'impression :

- Destination : votre imprimante, ou **Enregistrer au format PDF** ;
- Format : **A4**, marges **par défaut** ;
- Si les fonds de couleur n'apparaissent pas (rare), cochez **Graphiques d'arrière-plan**.

Le nom du PDF proposé reprend le type, le numéro et le client : `Facture - FAC-20261205-01 - Société X.pdf`.

## Fonctionnalités

- Facture, facture proforma, devis (titre, libellés et numéro adaptés).
- Reçu de paiement (numéro `REC-…`) : montant reçu en chiffres et en lettres, mode de paiement (espèces, chèque, virement, Mobile Money) avec référence et banque ou opérateur, motif, facture concernée et reste à payer, tampon « Payé » ou « Acompte ». Format carnet : une fiche en cases de 210 mm de large, environ 11 cm de haut, imprimée en haut de la feuille A4, à découper. Passer une facture remplie en type Reçu pré-remplit le reçu (client, n° de facture, montant = reste à payer).
- Lignes : désignation, détail facultatif, quantité, unité, prix unitaire ; monter, descendre, dupliquer, supprimer. Entrée ajoute une ligne.
- Remise en % ou en montant, TVA activable (18 % par défaut), frais (livraison, gestion…), acompte et reste à payer.
- Montant en toutes lettres (« Arrêtée la présente facture à la somme de… »), règles françaises respectées.
- Devises : GNF, FCFA, EUR, USD.
- Tampon « Payée » / « Partiellement payée », adresse de livraison, cachet ou signature scannée.
- Deux en-têtes : bandeau de couleur ou épuré (moins d'encre), 5 couleurs + couleur libre.
- Aperçu A4 en direct ; sur téléphone, bascule Saisie / Aperçu.
- Les factures longues continuent sur une 2ᵉ page (en-tête du tableau répété, totaux jamais coupés).

## Structure

```
src/
  App.jsx                    mise en page, onglets, aperçu à l'échelle, impression
  components/
    DocumentPanel.jsx        type, numéro, dates, modalités, statut, remarques
    ClientPanel.jsx          client et adresse de livraison
    ItemsPanel.jsx           lignes, remise, TVA, frais, acompte
    ReceiptPanel.jsx         reçu : montant, mode de paiement, facture concernée
    CompanyPanel.jsx         infos entreprise (enregistrées), apparence, sauvegarde
    InvoicePreview.jsx       la facture A4 elle-même
    ReceiptPreview.jsx       le reçu de paiement (petit format en cases)
    ui.jsx                   champs, boutons segmentés, interrupteurs, fenêtre modale
  lib/
    invoice.js               valeurs par défaut, types de document, calcul des totaux
    format.js                devises, formats de nombres et dates, montant en lettres
    numberToWords.js         nombres en toutes lettres
    storage.js               localStorage et redimensionnement des images
  styles/
    app.css                  interface et règles d'impression
    invoice.css              mise en page de la facture
    receipt.css              mise en page du reçu
```

## Personnaliser

- Ajouter une devise : `CURRENCIES` dans `src/lib/format.js`.
- Changer les couleurs proposées : `ACCENTS` dans `src/lib/invoice.js`.
- Valeurs de départ (nom, ville, TVA, délai…) : `DEFAULT_COMPANY` dans `src/lib/invoice.js`.
- Logo par défaut : `src/assets/logo-alco.png`.
