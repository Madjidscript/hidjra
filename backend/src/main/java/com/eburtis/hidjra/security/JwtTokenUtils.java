package com.eburtis.hidjra.security;

import com.eburtis.hidjra.domain.Utilisateur;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Date;
import java.util.Optional;

/** Fabrique et lit les jetons de l'espace d'administration. */
@Component
public class JwtTokenUtils {

    private final SecretKey cle;
    private final long dureeMinutes;

    public JwtTokenUtils(@Value("${app.jwt.secret}") String secret,
                         @Value("${app.jwt.duree-minutes}") long dureeMinutes) {
        byte[] octets = secret.getBytes(StandardCharsets.UTF_8);
        if (octets.length < 32) {
            throw new IllegalStateException("app.jwt.secret doit faire au moins 32 caractères.");
        }
        this.cle = Keys.hmacShaKeyFor(octets);
        this.dureeMinutes = dureeMinutes;
    }

    public Instant expiration() {
        return Instant.now().plus(dureeMinutes, ChronoUnit.MINUTES);
    }

    public String genererJeton(Utilisateur utilisateur, Instant expiration) {
        return Jwts.builder()
                .subject(utilisateur.getEmail())
                .claim("id", utilisateur.getId())
                .claim("nom", utilisateur.getNom())
                .issuedAt(new Date())
                .expiration(Date.from(expiration))
                .signWith(cle)
                .compact();
    }

    /** L'e-mail porté par le jeton, s'il est valide et non expiré. */
    public Optional<String> lireEmail(String jeton) {
        try {
            Claims claims = Jwts.parser().verifyWith(cle).build().parseSignedClaims(jeton).getPayload();
            return Optional.ofNullable(claims.getSubject());
        } catch (JwtException | IllegalArgumentException e) {
            return Optional.empty();
        }
    }
}
