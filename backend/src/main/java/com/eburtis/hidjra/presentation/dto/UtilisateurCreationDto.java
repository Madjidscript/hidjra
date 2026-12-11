package com.eburtis.hidjra.presentation.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record UtilisateurCreationDto(
        @NotBlank(message = "Le nom est obligatoire.") @Size(max = 120) String nom,
        @NotBlank(message = "L’e-mail est obligatoire.") @Email(message = "E-mail invalide.") @Size(max = 160) String email,
        @NotBlank(message = "Le mot de passe est obligatoire.")
        @Size(min = 8, max = 72, message = "8 caractères au minimum.") String motDePasse) {
}
