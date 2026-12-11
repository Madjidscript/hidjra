/**
 * Production. L'API est servie sur le même domaine que le site
 * (le serveur web renvoie /ws/** et /fichiers/** vers le back-end Spring Boot).
 * Si l'API est sur un autre domaine, mettre son adresse ici, ex. 'https://api.hidjravoyages.com'.
 */
export const environment = {
  production: true,
  apiUrl: '',
};
