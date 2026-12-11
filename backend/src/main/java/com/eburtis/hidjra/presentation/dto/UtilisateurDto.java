package com.eburtis.hidjra.presentation.dto;

import com.eburtis.hidjra.domain.Utilisateur;

import java.time.LocalDateTime;

public record UtilisateurDto(Long id, String nom, String email, boolean actif,
                             LocalDateTime dateCreation, LocalDateTime derniereConnexion) {

    public static UtilisateurDto de(Utilisateur u) {
        return new UtilisateurDto(u.getId(), u.getNom(), u.getEmail(), u.isActif(),
                u.getDateCreation(), u.getDerniereConnexion());
    }
}
