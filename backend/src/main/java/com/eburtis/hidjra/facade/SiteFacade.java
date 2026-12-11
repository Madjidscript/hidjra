package com.eburtis.hidjra.facade;

import com.eburtis.hidjra.domain.Demande;
import com.eburtis.hidjra.enums.TypeDemande;
import com.eburtis.hidjra.exception.HidjraException;
import com.eburtis.hidjra.presentation.dto.*;
import com.eburtis.hidjra.service.ContenuService;
import com.eburtis.hidjra.service.DemandeService;
import com.eburtis.hidjra.service.NotificationService;
import com.eburtis.hidjra.service.ParametreService;
import com.eburtis.hidjra.utils.LimiteurRequetes;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.util.List;
import java.util.Map;

/** Ce que le site public peut faire : lire ses réglages, déposer une demande. */
@Service
public class SiteFacade {

    /** Réglage qui ouvre ou ferme chaque formulaire. Le contact reste toujours ouvert. */
    private static final Map<TypeDemande, String> OUVERTURE = Map.of(
            TypeDemande.HADJ, "hadj.inscriptions_ouvertes",
            TypeDemande.OUMRA, "oumra.inscriptions_ouvertes",
            TypeDemande.BILLET, "billetterie.reservations_ouvertes");

    private final ParametreService parametreService;
    private final ContenuService contenuService;
    private final DemandeService demandeService;
    private final NotificationService notificationService;
    private final ObjectMapper objectMapper;
    private final LimiteurRequetes limiteur;

    public SiteFacade(ParametreService parametreService, ContenuService contenuService,
                      DemandeService demandeService, NotificationService notificationService,
                      ObjectMapper objectMapper,
                      @Value("${app.demandes.limite-par-heure}") int limiteParHeure) {
        this.parametreService = parametreService;
        this.contenuService = contenuService;
        this.demandeService = demandeService;
        this.notificationService = notificationService;
        this.objectMapper = objectMapper;
        this.limiteur = new LimiteurRequetes(limiteParHeure, Duration.ofHours(1));
    }

    @Transactional(readOnly = true)
    public SiteDto site() {
        return new SiteDto(
                parametreService.listerPublics(),
                contenuService.listerFormules(true).stream().map(FormuleDto::de).toList(),
                contenuService.listerArticles(true).stream().map(ArticleDto::de).toList(),
                contenuService.listerGaleries(true).stream().map(GalerieDto::de).toList());
    }

    @Transactional
    public DemandeRecueDto deposerDemande(DemandeCreationDto dto, String adresseIp) {
        // Champ piège rempli : c'est un robot. On répond comme si tout allait bien, sans rien garder.
        if (dto.siteWeb() != null && !dto.siteWeb().isBlank()) {
            return new DemandeRecueDto("--", "Demande reçue.");
        }
        if (!limiteur.autoriser(adresseIp)) {
            throw new HidjraException(HttpStatus.TOO_MANY_REQUESTS,
                    "Trop de demandes envoyées depuis cette connexion. Réessayez plus tard ou appelez-nous.");
        }
        String reglage = OUVERTURE.get(dto.type());
        if (reglage != null && !parametreService.estActif(reglage)) {
            throw new HidjraException(HttpStatus.CONFLICT,
                    dto.type().getLibelle() + " : les demandes sont fermées pour le moment. Contactez-nous par téléphone ou WhatsApp.");
        }
        String telephone = nettoyer(dto.telephone());
        String email = nettoyer(dto.email());
        if (telephone == null && email == null) {
            throw HidjraException.invalide("Indiquez un téléphone ou un e-mail pour que l'on puisse vous recontacter.");
        }

        Demande d = new Demande();
        d.setType(dto.type());
        d.setNom(dto.nom().trim());
        d.setTelephone(telephone);
        d.setEmail(email == null ? null : email.toLowerCase());
        d.setResume(nettoyer(dto.resume()));
        d.setDonnees(enJson(dto.sections() == null ? List.of() : dto.sections()));
        d.setAdresseIp(adresseIp);
        Demande enregistree = demandeService.creer(d);

        notificationService.signalerNouvelleDemande(new NotificationService.NouvelleDemande(
                enregistree.getReference(), enregistree.getType().getLibelle(), enregistree.getNom(),
                enregistree.getTelephone(), enregistree.getEmail(), enregistree.getResume()));

        return new DemandeRecueDto(enregistree.getReference(),
                "Votre demande est enregistrée. Un conseiller vous recontacte très vite.");
    }

    private String enJson(List<SectionDto> sections) {
        try {
            return objectMapper.writeValueAsString(Map.of("sections", sections));
        } catch (JsonProcessingException e) {
            throw HidjraException.invalide("Formulaire illisible.");
        }
    }

    private static String nettoyer(String s) {
        return s == null || s.isBlank() ? null : s.trim();
    }
}
