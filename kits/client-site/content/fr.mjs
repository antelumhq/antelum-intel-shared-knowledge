// Main language. Replace every value; keep the keys identical across languages.
export default {
  lang: 'fr',
  main: true,
  site: { name: '[Nom du client]', url: 'https://example.com' },
  meta: {
    title: '[Nom du client] | [Ce que fait le client, en une ligne]',
    description: '[Une ou deux phrases pour Google : qui, quoi, où.]',
  },
  nav: { label: 'Navigation principale', contact: 'Contact', skip: 'Aller au contenu' },
  home: {
    kicker: '[Accroche courte]',
    title: '[Le résultat pour le visiteur, en une phrase.]',
    lead: '[Deux lignes qui disent ce que le client fait et pour qui.]',
    cta: 'Nous écrire',
    sections: [
      { eyebrow: '[Rubrique]', title: '[Titre de section]', body: '[Texte court. Cinq éléments maximum par liste.]' },
    ],
  },
  contact: {
    title: 'Nous écrire',
    lead: 'Dites-nous ce dont vous avez besoin. Nous répondons sous deux jours ouvrés.',
    name: 'Nom', email: 'E-mail', message: 'Message', send: 'Envoyer',
    privacy: 'Votre message nous est envoyé par e-mail. Rien n’est conservé sur ce site.',
    sent: { title: 'Message envoyé', body: 'Merci. Nous revenons vers vous rapidement.' },
    failed: { title: 'Message non envoyé', body: 'Un problème est survenu. Réessayez, ou écrivez-nous directement par e-mail.' },
    notFound: { title: 'Page introuvable', body: 'Cette page n’existe pas ou a été déplacée.' },
  },
  footer: '© [Année] [Nom du client]',
};
