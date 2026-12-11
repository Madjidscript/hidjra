package com.eburtis.hidjra.exception;

import org.springframework.http.HttpStatus;

/**
 * Erreur métier : son message est montré tel quel à l'utilisateur,
 * il doit donc être en français clair.
 */
public class HidjraException extends RuntimeException {

    private final HttpStatus statut;

    public HidjraException(HttpStatus statut, String message) {
        super(message);
        this.statut = statut;
    }

    public HttpStatus getStatut() {
        return statut;
    }

    public static HidjraException introuvable(String quoi) {
        return new HidjraException(HttpStatus.NOT_FOUND, quoi + " introuvable.");
    }

    public static HidjraException invalide(String message) {
        return new HidjraException(HttpStatus.BAD_REQUEST, message);
    }
}
