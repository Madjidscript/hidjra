-- Valeurs de départ, reprises du site actuel. Elles se modifient ensuite
-- depuis l'administration (menu Paramètres) : ce fichier ne sert qu'une fois.
-- Types : TEXTE, TEXTE_LONG, LISTE (une valeur par ligne), DATE, NOMBRE,
--         BOOLEEN, EMAIL, TELEPHONE, URL
INSERT INTO parametre (cle, groupe, libelle, aide, type, valeur, ordre, publie) VALUES
-- Agence
('agence.nom',          'agence', 'Nom de l’agence', NULL, 'TEXTE', 'Hidjra Voyages', 1, TRUE),
('agence.nom_complet',  'agence', 'Nom complet', NULL, 'TEXTE', 'Agence Hidjra Voyages Hadj et Oumra', 2, TRUE),
('agence.whatsapp',     'agence', 'Numéro WhatsApp', 'Indicatif compris, sans espace ni « + » (ex. 2250787412899). Reçoit les messages du bouton flottant et des formulaires.', 'TELEPHONE', '2250787412899', 3, TRUE),
('agence.telephones',   'agence', 'Téléphones affichés', 'Un numéro par ligne.', 'LISTE', '+225 27 22 59 00 00
+225 07 08 62 30 02
+225 07 87 41 28 99', 4, TRUE),
('agence.email',        'agence', 'E-mail de contact', NULL, 'EMAIL', 'infos@hidjravoyages.com', 5, TRUE),
('agence.adresse',      'agence', 'Adresse', NULL, 'TEXTE', 'Riviera 3, immeuble G.T, en face de Cap Nord', 6, TRUE),
('agence.ville',        'agence', 'Ville', NULL, 'TEXTE', 'Cocody, Abidjan · Côte d’Ivoire', 7, TRUE),
('agence.horaires',     'agence', 'Horaires d’ouverture', 'Une ligne par plage, sous la forme « Jours | Heures ».', 'LISTE', 'Lundi – Vendredi | 08h00 – 17h30
Samedi | 09h00 – 12h30', 8, TRUE),
-- Réseaux sociaux
('reseaux.facebook',  'reseaux', 'Facebook',  'Laisser vide pour masquer.', 'URL', 'https://www.facebook.com/HidjraVoyage', 1, TRUE),
('reseaux.instagram', 'reseaux', 'Instagram', 'Laisser vide pour masquer.', 'URL', 'https://www.instagram.com/reel/C772w6YPt-1/', 2, TRUE),
('reseaux.tiktok',    'reseaux', 'TikTok',    'Laisser vide pour masquer.', 'URL', 'https://www.tiktok.com/@agence_hidjra_voyages', 3, TRUE),
('reseaux.youtube',   'reseaux', 'YouTube',   'Laisser vide pour masquer.', 'URL', 'https://www.youtube.com/@agencehidjravoyages2392', 4, TRUE),
-- Hadj
('hadj.annee',                 'hadj', 'Année du Hadj', 'Affichée dans les titres et les formulaires.', 'NOMBRE', '2027', 1, TRUE),
('hadj.depart',                'hadj', 'Date de départ (probable)', 'Alimente le compte à rebours de l’accueil.', 'DATE', '2027-05-01', 2, TRUE),
('hadj.retour',                'hadj', 'Date de retour (probable)', NULL, 'DATE', '2027-05-25', 3, TRUE),
('hadj.inscriptions_ouvertes', 'hadj', 'Préinscriptions ouvertes', 'Décoché : le formulaire affiche un message et n’accepte plus de demandes.', 'BOOLEEN', 'true', 4, TRUE),
('hadj.documents',             'hadj', 'Documents à fournir', 'Un document par ligne.', 'LISTE', '01 passeport à jour, valide au moins un an
06 photos d’identité du même tirage
Certificat de résidence
01 carnet jaune de vaccination à jour
01 CMAH obtenu après le bilan médical', 5, TRUE),
('hadj.vaccins',               'hadj', 'Vaccins obligatoires', 'Un vaccin par ligne.', 'LISTE', 'Fièvre jaune
Méningite ACYW135
Grippe
Pneumo 23', 6, TRUE),
-- Oumra
('oumra.ramadan',              'oumra', 'Texte « Oumra du Ramadan »', 'Dates de la prochaine édition, ou de la dernière.', 'TEXTE_LONG', 'Dernière édition : départ le 06 mars, retour le 19 mars 2026. Prochaines dates auprès d’un conseiller.', 1, TRUE),
('oumra.decembre',             'oumra', 'Texte « Oumra de décembre »', NULL, 'TEXTE_LONG', 'Pendant les fêtes de fin d’année, une Oumra accompagnée par nos encadreurs.', 2, TRUE),
('oumra.inscriptions_ouvertes','oumra', 'Inscriptions ouvertes', 'Décoché : le formulaire affiche un message et n’accepte plus de demandes.', 'BOOLEEN', 'true', 3, TRUE),
('oumra.documents',            'oumra', 'Documents à fournir', 'Un document par ligne.', 'LISTE', '01 passeport à jour, valide au moins un an
01 photo d’identité
01 carnet jaune de vaccination à jour', 4, TRUE),
('oumra.vaccins',              'oumra', 'Vaccins obligatoires', 'Un vaccin par ligne.', 'LISTE', 'Fièvre jaune
Méningite ACYW135
Grippe', 5, TRUE),
-- Billetterie
('billetterie.reservations_ouvertes', 'billetterie', 'Réservations de billets ouvertes', NULL, 'BOOLEEN', 'true', 1, TRUE),
-- Compte séquestre
('sequestre.banque',    'sequestre', 'Banque', NULL, 'TEXTE', 'Coris Bank International', 1, TRUE),
('sequestre.titulaire', 'sequestre', 'Titulaire du compte', NULL, 'TEXTE', 'Agence Hidjra Voyages', 2, TRUE),
('sequestre.rib',       'sequestre', 'RIB', 'Tel qu’il doit être copié par le pèlerin.', 'TEXTE', '01015-004959524402-61', 3, TRUE),
-- Liens
('liens.suivi_inscription', 'liens', 'Lien « Suivre mon dossier »', 'Plateforme officielle de suivi des pèlerins.', 'URL', 'https://www.sygephidjra.ci/index.php?home=pel', 1, TRUE),
-- Notifications (jamais envoyées au site)
('notifications.actives',      'notifications', 'Recevoir un e-mail à chaque demande', 'Nécessite un serveur d’envoi configuré (variables MAIL_*).', 'BOOLEEN', 'true', 1, FALSE),
('notifications.destinataires','notifications', 'Adresses qui reçoivent les demandes', 'Une adresse par ligne.', 'LISTE', 'infos@hidjravoyages.com', 2, FALSE),
('notifications.accuse',       'notifications', 'Envoyer un accusé de réception au demandeur', 'Seulement s’il a donné son e-mail.', 'BOOLEEN', 'true', 3, FALSE);
