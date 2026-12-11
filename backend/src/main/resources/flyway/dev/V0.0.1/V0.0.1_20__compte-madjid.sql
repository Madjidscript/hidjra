-- Accès administrateur de démonstration, chargé UNIQUEMENT en local (profil « local »).
-- Identifiant : madjid@hidjravoyages.com · mot de passe : madjid
-- En production, créer les comptes depuis l'administration (menu Comptes), avec un vrai mot de passe.
INSERT INTO utilisateur (nom, email, mot_de_passe, actif, date_creation)
SELECT 'Madjid', 'madjid@hidjravoyages.com', '$2a$10$Tc3sxHwQSSZ.pA7ZLfC5b.QVOP6/Wzs1M0kCtsT./z2MyPxoMy.IO', TRUE, CURRENT_TIMESTAMP
WHERE NOT EXISTS (SELECT 1 FROM utilisateur WHERE email = 'madjid@hidjravoyages.com');
