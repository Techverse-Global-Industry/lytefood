export const fr = {
  meta: {
    title: "LYTE FOOD, commander à Cotonou (démo)",
    description:
      "Démo d’une app de commande pour LYTE FOOD à Cotonou : le menu du moment, le panier et l’envoi de la commande par WhatsApp.",
  },
  language: {
    name: "Français",
    switchLabel: "Lire cette page en français",
  },
  header: {
    homeLink: "LYTE FOOD, accueil",
  },
  home: {
    menuButton: "Voir le menu du jour",
    scenes: {
      midi: { title: "Midi à Cotonou.", line: "Le poisson est prêt." },
    },
  },
  whatsapp: {
    open: "Ouvrir WhatsApp",
    preparing: "Préparation du message…",
    demoNumberMissing:
      "Envoi désactivé : le numéro WhatsApp de test de la démo n’est pas encore réglé.",
    branchNumberMissing:
      "Envoi désactivé : le numéro WhatsApp de ce restaurant n’est pas encore connu.",
  },
  board: {
    title: "Commandes",
    intro:
      "Une commande apparaît ici quand vous ouvrez son lien depuis WhatsApp, sur cet appareil.",
    empty:
      "Aucune commande sur cet appareil pour l’instant. Ouvrez le lien d’une commande reçue sur WhatsApp.",
    loading: "Chargement des commandes…",
    added: "Commande {id} ajoutée.",
    already: "Commande {id} déjà sur le tableau.",
    damaged: "Ce lien de commande est abîmé. Demandez au client de renvoyer son message.",
    storageError:
      "Ce navigateur ne peut pas garder les commandes. Ouvrez le lien dans Chrome ou un autre navigateur.",
    due: "Pour {time}",
    total: "Total estimé",
    customer: "Client",
    note: "Note",
    modes: { retrait: "Retrait", livraison: "Livraison", "sur-place": "Sur place" },
    stages: {
      nouvelle: "Nouvelle",
      preparation: "En préparation",
      prete: "Prête",
      remise: "Remise",
      annulee: "Annulée",
    },
    trialLink: "Envoyer une commande d’essai",
  },
  trial: {
    title: "Commande d’essai",
    intro:
      "Pour tester le lien entre deux appareils : choisissez un restaurant et une taille, ouvrez WhatsApp et envoyez. Ouvrez ensuite le lien du message sur l’autre appareil.",
    branch: "Restaurant",
    size: "Nombre de lignes",
    name: "Nom du client",
    defaultName: "Essai",
    message: "Message envoyé",
    linkLength: "Lien équipe : {count} caractères",
    back: "Retour aux commandes",
  },
  footer: {
    demo: "Démo. Photos d’illustration et prix d’exemple.",
  },
};

export type Dictionary = typeof fr;
