package com.eburtis.hidjra.exception;

import java.util.Map;

/** Corps renvoyé au client quand une requête échoue. */
public record ApplicationErreur(int statut, String message, Map<String, String> champs) {
}
