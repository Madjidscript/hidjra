package com.eburtis.hidjra.config;

import com.eburtis.hidjra.security.JwtRequestFilter;
import com.eburtis.hidjra.service.FichierService;
import org.springframework.boot.web.servlet.FilterRegistrationBean;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.CacheControl;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.util.concurrent.TimeUnit;

@Configuration
public class WebConfig implements WebMvcConfigurer {

    private final FichierService fichierService;

    public WebConfig(FichierService fichierService) {
        this.fichierService = fichierService;
    }

    /** Les images envoyées depuis l'administration, servies sous /fichiers/... */
    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        registry.addResourceHandler("/fichiers/**")
                .addResourceLocations(fichierService.dossier().toUri().toString())
                .setCacheControl(CacheControl.maxAge(30, TimeUnit.DAYS).cachePublic());
    }

    /** Le filtre JWT ne doit tourner que dans la chaîne de Spring Security, pas une seconde fois. */
    @Bean
    public FilterRegistrationBean<JwtRequestFilter> desactiverEnregistrementAutomatique(JwtRequestFilter filtre) {
        FilterRegistrationBean<JwtRequestFilter> enregistrement = new FilterRegistrationBean<>(filtre);
        enregistrement.setEnabled(false);
        return enregistrement;
    }
}
