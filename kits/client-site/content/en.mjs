// Second language. Same keys as fr.mjs.
export default {
  lang: 'en',
  site: { name: '[Nom du client]', url: 'https://example.com' },
  meta: {
    title: '[Nom du client] | [Ce que fait le client, en une ligne]',
    description: '[Une ou deux phrases pour Google : qui, quoi, où.]',
  },
  nav: { label: 'Main navigation', contact: 'Contact', skip: 'Skip to content' },
  home: {
    kicker: '[Accroche courte]',
    title: '[Le résultat pour le visiteur, en une phrase.]',
    lead: '[Deux lignes qui disent ce que le client fait et pour qui.]',
    cta: 'Write to us',
    sections: [
      { eyebrow: '[Rubrique]', title: '[Titre de section]', body: '[Texte court. Cinq éléments maximum par liste.]' },
    ],
  },
  contact: {
    title: 'Write to us',
    lead: 'Tell us what you need. We reply within two working days.',
    name: 'Name', email: 'Email', message: 'Message', send: 'Send',
    privacy: 'Your message reaches us by email. Nothing is stored on this site.',
    sent: { title: 'Message sent', body: 'Thank you. We will get back to you soon.' },
    failed: { title: 'Message not sent', body: 'Something went wrong. Try again, or email us directly.' },
    notFound: { title: 'Page not found', body: 'This page does not exist or has moved.' },
  },
  footer: '© [Année] [Nom du client]',
};
