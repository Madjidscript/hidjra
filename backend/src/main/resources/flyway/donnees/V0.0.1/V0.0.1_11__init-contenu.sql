-- Contenu de départ, repris du site actuel.
INSERT INTO formule (type, nom, accroche, image, chambres, prix, vedette, ordre, actif) VALUES
('HADJ',  'Standard', 'L’essentiel du pèlerinage, encadré de bout en bout.', 'images/kaaba-1.png', '4,3,2', NULL, FALSE, 1, TRUE),
('HADJ',  'Confort',  'Un hébergement plus proche et un rythme plus serein.', 'images/kaaba-2.png', '4,3,2', NULL, FALSE, 2, TRUE),
('HADJ',  'VIP',      'Le meilleur de nos prestations, pour vous consacrer à l’essentiel.', 'images/kaaba-3.png', '4,3,2', NULL, TRUE, 3, TRUE),
('OUMRA', 'Standard', 'Petit déjeuner inclus, assistance de proximité.', 'images/oumra.png', '4,3,2', NULL, FALSE, 1, TRUE),
('OUMRA', 'Confort',  'Buffet ouvert et hôtels au plus près des lieux saints.', 'images/kaaba-1.png', '4,3,2', NULL, FALSE, 2, TRUE),
('OUMRA', 'VIP',      'Une Oumra du Ramadan dans les meilleures conditions.', 'images/kaaba-2.png', '4,3,2', NULL, TRUE, 3, TRUE);

INSERT INTO article (titre, date_publication, image, lien, ordre, actif) VALUES
('Clôture de la formation des pèlerins – Édition du 02/05/2026', '2026-05-08', 'images/blog-formation.jpg', 'https://hidjravoyages.com/blog_/cloture-de-la-formation-des-pelerins-edition-du-02-05-2026/', 1, TRUE),
('Cérémonie de gratitude : Hidjra Voyages aux côtés de ses pèlerins de la diaspora', '2026-05-08', 'images/blog-gratitude.jpg', 'https://hidjravoyages.com/blog_/ceremonie-de-gratitude-hidjra-voyages-aux-cotes-de-ses-pelerins-de-la-diaspora/', 2, TRUE),
('Organisation du Hadj 2026 : séance de travail entre Saudi Qaid et les opérateurs privés ivoiriens', '2026-05-08', 'images/blog-saudi-qaid.jpg', 'https://hidjravoyages.com/blog_/organisation-du-hadj-2026-seance-de-travail-entre-saudi-qaid-et-les-operateurs-prives-ivoirien/', 3, TRUE);

INSERT INTO galerie (type, titre, lieu, image, lien, ordre, actif) VALUES
('HADJ',  'Hadj 2025', 'La Mecque · Médine', 'images/hadj-2025.jpg', 'https://hidjravoyages.com/galeries/hadj-2025/', 1, TRUE),
('HADJ',  'Hadj 2024', 'La Mecque · Médine', 'images/hadj-2024.jpg', 'https://hidjravoyages.com/galeries/hadj-2024/', 2, TRUE),
('HADJ',  'Hadj 2023', 'La Mecque · Médine', 'images/hadj-2023.jpg', 'https://hidjravoyages.com/galeries/hadj-2023/', 3, TRUE),
('HADJ',  'Hadj 2022', 'La Mecque · Médine', 'images/hadj-2022.jpg', 'https://hidjravoyages.com/galeries/hadj-2022/', 4, TRUE),
('HADJ',  'Hadj 2019', 'La Mecque · Médine', 'images/hadj-2019.jpg', 'https://hidjravoyages.com/galeries/hadj-2019/', 5, TRUE),
('OUMRA', 'Oumra Ramadan 2025', 'La Mecque', 'images/oumra-2025.jpg', 'https://hidjravoyages.com/galeries/oumra-ramadan-2025/', 1, TRUE),
('OUMRA', 'Oumra Ramadan 2024', 'La Mecque', 'images/oumra-2024.jpg', 'https://hidjravoyages.com/galeries/oumra-ramadan-2024/', 2, TRUE),
('OUMRA', 'Oumra Ramadan 2023', 'La Mecque', 'images/oumra-2023.jpg', 'https://hidjravoyages.com/galeries/oumra-ramadan-2023/', 3, TRUE),
('OUMRA', 'Oumra Ramadan 2022', 'La Mecque', 'images/oumra-2022.jpg', 'https://hidjravoyages.com/galeries/oumra-ramadan-2022/', 4, TRUE);
