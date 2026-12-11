package com.eburtis.hidjra.presentation.dto;

import jakarta.validation.constraints.NotBlank;

/** Identifiants saisis sur la page de connexion. */
public record ConnexionDto(
        @NotBlank(message = "Saisissez votre e-mail.") String email,
        @NotBlank(message = "Saisissez votre mot de passe.") String motDePasse) {
}
