package com.eburtis.hidjra.presentation.dto;

import com.eburtis.hidjra.enums.StatutDemande;
import com.eburtis.hidjra.enums.TypeDemande;

import java.time.LocalDateTime;
import java.util.List;

/** Une demande complète, telle que l'agence la consulte. */
public record DemandeDetailDto(Long id, String reference, TypeDemande type, String typeLibelle,
                               StatutDemande statut, String nom, String telephone, String email,
                               List<SectionDto> sections, String resume, String noteInterne,
                               LocalDateTime dateCreation, LocalDateTime dateModification) {
}
