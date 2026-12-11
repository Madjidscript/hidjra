package com.eburtis.hidjra;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;

/**
 * Back-end du site Hidjra Voyages :
 *  - sert au site les réglages modifiables (coordonnées, dates, RIB, formules...) ;
 *  - enregistre les demandes envoyées par les formulaires et prévient l'agence par e-mail ;
 *  - porte l'espace d'administration (/ws/admin/**), protégé par jeton JWT.
 */
@SpringBootApplication
@EnableAsync
public class HidjraApplication {

    public static void main(String[] args) {
        SpringApplication.run(HidjraApplication.class, args);
    }
}
