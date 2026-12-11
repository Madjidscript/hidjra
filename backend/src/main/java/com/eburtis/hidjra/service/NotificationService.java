package com.eburtis.hidjra.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.util.List;

/**
 * Prévient l'agence à chaque nouvelle demande et, si on le souhaite, envoie un accusé
 * de réception au demandeur. Tout part en arrière-plan : un serveur d'e-mails lent ou
 * en panne ne bloque jamais l'envoi du formulaire (la demande est déjà enregistrée).
 */
@Service
public class NotificationService {

    private static final Logger LOG = LoggerFactory.getLogger(NotificationService.class);

    private final ObjectProvider<JavaMailSender> expediteurMail;
    private final ParametreService parametreService;
    private final String hote;
    private final String expediteur;

    public NotificationService(ObjectProvider<JavaMailSender> expediteurMail, ParametreService parametreService,
                               @Value("${spring.mail.host:}") String hote,
                               @Value("${app.mail.expediteur}") String expediteur) {
        this.expediteurMail = expediteurMail;
        this.parametreService = parametreService;
        this.hote = hote;
        this.expediteur = expediteur;
    }

    /** Ce dont la notification a besoin, copié avant de quitter la transaction. */
    public record NouvelleDemande(String reference, String typeLibelle, String nom, String telephone,
                                  String email, String resume) {
    }

    public boolean estConfigure() {
        return hote != null && !hote.isBlank() && expediteurMail.getIfAvailable() != null;
    }

    @Async
    public void signalerNouvelleDemande(NouvelleDemande d) {
        if (!estConfigure() || !parametreService.estActif("notifications.actives")) return;

        List<String> destinataires = parametreService.liste("notifications.destinataires");
        if (!destinataires.isEmpty()) {
            envoyer(destinataires, "[" + d.reference() + "] " + d.typeLibelle() + " - " + d.nom(),
                    "Nouvelle demande reçue sur le site.\n\n"
                            + "Référence : " + d.reference() + "\n"
                            + "Type : " + d.typeLibelle() + "\n"
                            + "Nom : " + d.nom() + "\n"
                            + "Téléphone : " + valeur(d.telephone()) + "\n"
                            + "E-mail : " + valeur(d.email()) + "\n\n"
                            + valeur(d.resume()).replace("*", "") + "\n\n"
                            + "Retrouvez-la dans l'espace d'administration, menu Demandes.");
        }

        if (d.email() != null && !d.email().isBlank() && parametreService.estActif("notifications.accuse")) {
            String agence = valeur(parametreService.valeur("agence.nom"));
            List<String> telephones = parametreService.liste("agence.telephones");
            envoyer(List.of(d.email()), agence + " - nous avons bien reçu votre demande " + d.reference(),
                    "Bonjour " + d.nom() + ",\n\n"
                            + "Nous avons bien reçu votre demande (" + d.typeLibelle().toLowerCase() + "), "
                            + "enregistrée sous la référence " + d.reference() + ".\n"
                            + "Un conseiller vous recontacte très vite.\n\n"
                            + (telephones.isEmpty() ? "" : "Pour toute question : " + String.join(" / ", telephones) + "\n\n")
                            + "Qu'Allah facilite votre voyage.\n" + agence);
        }
    }

    private void envoyer(List<String> a, String sujet, String texte) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(expediteur);
            message.setTo(a.toArray(String[]::new));
            message.setSubject(sujet);
            message.setText(texte);
            expediteurMail.getObject().send(message);
        } catch (Exception e) {
            LOG.warn("E-mail non envoyé ({}) : {}", sujet, e.getMessage());
        }
    }

    private static String valeur(String s) {
        return s == null || s.isBlank() ? "-" : s;
    }
}
