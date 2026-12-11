package com.eburtis.hidjra.controller;

import com.eburtis.hidjra.facade.SiteFacade;
import com.eburtis.hidjra.presentation.dto.DemandeCreationDto;
import com.eburtis.hidjra.presentation.dto.DemandeRecueDto;
import com.eburtis.hidjra.presentation.dto.SiteDto;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.concurrent.TimeUnit;

/** Ce que le site public appelle, sans connexion. */
@RestController
@RequestMapping("/ws/public")
public class SitePublicController {

    private final SiteFacade siteFacade;

    public SitePublicController(SiteFacade siteFacade) {
        this.siteFacade = siteFacade;
    }

    /** Réglages, formules, actualités et galeries, lus par le site à son chargement. */
    @GetMapping("/site")
    public ResponseEntity<SiteDto> site() {
        return ResponseEntity.ok()
                .cacheControl(CacheControl.maxAge(60, TimeUnit.SECONDS).cachePublic())
                .body(siteFacade.site());
    }

    @PostMapping("/demandes")
    @ResponseStatus(HttpStatus.CREATED)
    public DemandeRecueDto deposerDemande(@Valid @RequestBody DemandeCreationDto dto, HttpServletRequest requete) {
        return siteFacade.deposerDemande(dto, requete.getRemoteAddr());
    }
}
