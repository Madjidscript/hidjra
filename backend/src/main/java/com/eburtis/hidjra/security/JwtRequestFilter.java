package com.eburtis.hidjra.security;

import com.eburtis.hidjra.domain.Utilisateur;
import com.eburtis.hidjra.repository.UtilisateurRepository;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;

/** Lit l'en-tête « Authorization: Bearer ... » et authentifie l'administrateur. */
@Component
public class JwtRequestFilter extends OncePerRequestFilter {

    private final JwtTokenUtils jwtTokenUtils;
    private final UtilisateurRepository utilisateurRepository;

    public JwtRequestFilter(JwtTokenUtils jwtTokenUtils, UtilisateurRepository utilisateurRepository) {
        this.jwtTokenUtils = jwtTokenUtils;
        this.utilisateurRepository = utilisateurRepository;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest requete, HttpServletResponse reponse, FilterChain chaine)
            throws ServletException, IOException {
        String entete = requete.getHeader("Authorization");
        if (entete != null && entete.startsWith("Bearer ")
                && SecurityContextHolder.getContext().getAuthentication() == null) {
            jwtTokenUtils.lireEmail(entete.substring(7))
                    .flatMap(utilisateurRepository::findByEmailIgnoreCase)
                    // Un compte désactivé perd l'accès tout de suite, même avec un jeton encore valide.
                    .filter(Utilisateur::isActif)
                    .ifPresent(u -> {
                        var authentification = new UsernamePasswordAuthenticationToken(
                                new UtilisateurConnecte(u.getId(), u.getEmail(), u.getNom()), null,
                                List.of(new SimpleGrantedAuthority("ROLE_ADMIN")));
                        SecurityContextHolder.getContext().setAuthentication(authentification);
                    });
        }
        chaine.doFilter(requete, reponse);
    }
}
