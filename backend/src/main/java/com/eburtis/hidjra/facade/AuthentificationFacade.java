package com.eburtis.hidjra.facade;

import com.eburtis.hidjra.domain.Utilisateur;
import com.eburtis.hidjra.exception.HidjraException;
import com.eburtis.hidjra.presentation.dto.*;
import com.eburtis.hidjra.security.JwtTokenUtils;
import com.eburtis.hidjra.security.SecurityUtils;
import com.eburtis.hidjra.service.UtilisateurService;
import com.eburtis.hidjra.utils.LimiteurRequetes;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.Instant;
import java.util.List;

/** Connexion à l'administration et gestion des comptes. */
@Service
public class AuthentificationFacade {

    private final UtilisateurService utilisateurService;
    private final JwtTokenUtils jwtTokenUtils;
    /** 10 essais par quart d'heure et par adresse : de quoi se tromper, pas de quoi deviner. */
    private final LimiteurRequetes limiteur = new LimiteurRequetes(10, Duration.ofMinutes(15));

    public AuthentificationFacade(UtilisateurService utilisateurService, JwtTokenUtils jwtTokenUtils) {
        this.utilisateurService = utilisateurService;
        this.jwtTokenUtils = jwtTokenUtils;
    }

    @Transactional
    public JetonDto connecter(ConnexionDto dto, String adresseIp) {
        if (!limiteur.autoriser(adresseIp)) {
            throw new HidjraException(HttpStatus.TOO_MANY_REQUESTS, "Trop de tentatives. Réessayez dans un quart d'heure.");
        }
        Utilisateur u = utilisateurService.authentifier(dto.email(), dto.motDePasse());
        Instant expiration = jwtTokenUtils.expiration();
        return new JetonDto(jwtTokenUtils.genererJeton(u, expiration), expiration, UtilisateurDto.de(u));
    }

    public UtilisateurDto moi() {
        return UtilisateurDto.de(utilisateurService.trouver(SecurityUtils.utilisateurConnecte().id()));
    }

    public void changerMotDePasse(MotDePasseDto dto) {
        utilisateurService.changerMotDePasse(SecurityUtils.utilisateurConnecte().id(), dto.actuel(), dto.nouveau());
    }

    public List<UtilisateurDto> listerComptes() {
        return utilisateurService.lister().stream().map(UtilisateurDto::de).toList();
    }

    public UtilisateurDto creerCompte(UtilisateurCreationDto dto) {
        return UtilisateurDto.de(utilisateurService.creer(dto.nom(), dto.email(), dto.motDePasse()));
    }

    public UtilisateurDto basculerCompte(Long id) {
        return UtilisateurDto.de(utilisateurService.basculerActif(id, SecurityUtils.utilisateurConnecte().id()));
    }

    public void supprimerCompte(Long id) {
        utilisateurService.supprimer(id, SecurityUtils.utilisateurConnecte().id());
    }
}
