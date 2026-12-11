package com.eburtis.hidjra.security;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.List;

/**
 * Trois zones :
 *  - /ws/public/**          : ouvert au site (lecture des réglages, envoi d'une demande) ;
 *  - /ws/securite/connexion : ouvert (formulaire de connexion) ;
 *  - tout le reste          : administrateur connecté.
 */
@Configuration
@EnableWebSecurity
public class SecurityConfig {

    private static final String[] URL_PUBLIQUES = {
            "/ws/public/**",
            "/ws/securite/connexion",
            "/fichiers/**",
            "/actuator/health",
            "/error",
    };

    private final JwtRequestFilter jwtRequestFilter;
    private final List<String> origines;

    public SecurityConfig(JwtRequestFilter jwtRequestFilter, @Value("${app.cors.origines}") String origines) {
        this.jwtRequestFilter = jwtRequestFilter;
        this.origines = Arrays.stream(origines.split(",")).map(String::trim).filter(s -> !s.isEmpty()).toList();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                .csrf(AbstractHttpConfigurer::disable)
                .cors(Customizer.withDefaults())
                .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                        .requestMatchers(URL_PUBLIQUES).permitAll()
                        .anyRequest().hasRole("ADMIN"))
                .exceptionHandling(e -> e.authenticationEntryPoint((requete, reponse, ex) -> {
                    reponse.setStatus(401);
                    reponse.setContentType(MediaType.APPLICATION_JSON_VALUE);
                    reponse.setCharacterEncoding(StandardCharsets.UTF_8.name());
                    reponse.getWriter().write("{\"statut\":401,\"message\":\"Connectez-vous pour continuer.\"}");
                }))
                .addFilterBefore(jwtRequestFilter, UsernamePasswordAuthenticationFilter.class);
        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOrigins(origines);
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(List.of("Authorization", "Content-Type"));
        config.setExposedHeaders(List.of("Content-Disposition"));
        config.setMaxAge(3600L);
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }
}
