package com.eburtis.hidjra.presentation.dto;

import com.eburtis.hidjra.enums.TypeDemande;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.List;

/**
 * Une demande envoyée par un formulaire du site.
 * « siteWeb » est un champ piège invisible : un humain le laisse vide, un robot le remplit.
 */
public record DemandeCreationDto(
        @NotNull(message = "Type de demande manquant.") TypeDemande type,
        @NotBlank(message = "Le nom est obligatoire.") @Size(max = 200) String nom,
        @Size(max = 40) String telephone,
        @Email(message = "Adresse e-mail invalide.") @Size(max = 160) String email,
        @Valid @Size(max = 12) List<SectionDto> sections,
        @Size(max = 20000) String resume,
        String siteWeb) {
}
