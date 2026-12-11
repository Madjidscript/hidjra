package com.eburtis.hidjra.config;

import com.eburtis.hidjra.service.UtilisateurService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

/**
 * Au tout premier démarrage (aucun compte en base), crée l'administrateur décrit par
 * app.admin.* (variables ADMIN_EMAIL, ADMIN_MOT_DE_PASSE). Ensuite, ne fait plus rien :
 * les comptes se gèrent depuis l'administration.
 */
@Component
public class InitialisationAdmin implements ApplicationRunner {

    private static final Logger LOG = LoggerFactory.getLogger(InitialisationAdmin.class);

    private final UtilisateurService utilisateurService;
    private final String email;
    private final String motDePasse;
    private final String nom;

    public InitialisationAdmin(UtilisateurService utilisateurService,
                               @Value("${app.admin.email}") String email,
                               @Value("${app.admin.mot-de-passe}") String motDePasse,
                               @Value("${app.admin.nom}") String nom) {
        this.utilisateurService = utilisateurService;
        this.email = email;
        this.motDePasse = motDePasse;
        this.nom = nom;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (!utilisateurService.aucunCompte()) return;
        utilisateurService.creer(nom, email, motDePasse);
        LOG.warn("Premier compte administrateur créé : {}. Changez son mot de passe dès la première connexion.", email);
    }
}
