package com.eburtis.hidjra.presentation.dto;

import java.time.Instant;

/** Réponse à une connexion réussie. */
public record JetonDto(String jeton, Instant expireLe, UtilisateurDto utilisateur) {
}
