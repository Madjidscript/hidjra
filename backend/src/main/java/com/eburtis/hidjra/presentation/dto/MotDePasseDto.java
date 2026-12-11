package com.eburtis.hidjra.presentation.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record MotDePasseDto(
        @NotBlank(message = "Saisissez votre mot de passe actuel.") String actuel,
        @NotBlank(message = "Saisissez le nouveau mot de passe.")
        @Size(min = 8, max = 72, message = "8 caractères au minimum.") String nouveau) {
}
