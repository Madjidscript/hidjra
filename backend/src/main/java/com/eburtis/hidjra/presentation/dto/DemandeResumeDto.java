package com.eburtis.hidjra.presentation.dto;

import com.eburtis.hidjra.domain.Demande;
import com.eburtis.hidjra.enums.StatutDemande;
import com.eburtis.hidjra.enums.TypeDemande;

import java.time.LocalDateTime;

/** Une ligne de la liste des demandes. */
public record DemandeResumeDto(Long id, String reference, TypeDemande type, String typeLibelle,
                               StatutDemande statut, String nom, String telephone, String email,
                               LocalDateTime dateCreation) {

    public static DemandeResumeDto de(Demande d) {
        return new DemandeResumeDto(d.getId(), d.getReference(), d.getType(), d.getType().getLibelle(),
                d.getStatut(), d.getNom(), d.getTelephone(), d.getEmail(), d.getDateCreation());
    }
}
