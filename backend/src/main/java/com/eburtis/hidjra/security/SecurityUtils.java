package com.eburtis.hidjra.security;

import com.eburtis.hidjra.exception.HidjraException;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

public final class SecurityUtils {

    private SecurityUtils() {
    }

    public static UtilisateurConnecte utilisateurConnecte() {
        Authentication a = SecurityContextHolder.getContext().getAuthentication();
        if (a != null && a.getPrincipal() instanceof UtilisateurConnecte u) {
            return u;
        }
        throw new HidjraException(HttpStatus.UNAUTHORIZED, "Session expirée, reconnectez-vous.");
    }
}
