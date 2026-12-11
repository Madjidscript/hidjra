package com.eburtis.hidjra.presentation.dto;

import com.eburtis.hidjra.enums.StatutDemande;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record DemandeMiseAJourDto(
        @NotNull(message = "Choisissez un statut.") StatutDemande statut,
        @Size(max = 4000) String noteInterne) {
}
