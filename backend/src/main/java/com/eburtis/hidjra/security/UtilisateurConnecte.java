package com.eburtis.hidjra.security;

/** Ce que l'on garde de l'administrateur pendant une requête. */
public record UtilisateurConnecte(Long id, String email, String nom) {
}
