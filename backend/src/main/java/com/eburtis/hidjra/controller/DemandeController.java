package com.eburtis.hidjra.controller;

import com.eburtis.hidjra.enums.StatutDemande;
import com.eburtis.hidjra.enums.TypeDemande;
import com.eburtis.hidjra.facade.DemandeFacade;
import com.eburtis.hidjra.presentation.dto.*;
import jakarta.validation.Valid;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.nio.charset.StandardCharsets;
import java.time.LocalDate;

@RestController
@RequestMapping("/ws/admin")
public class DemandeController {

    private final DemandeFacade demandeFacade;

    public DemandeController(DemandeFacade demandeFacade) {
        this.demandeFacade = demandeFacade;
    }

    @GetMapping("/tableau-de-bord")
    public TableauDeBordDto tableauDeBord() {
        return demandeFacade.tableauDeBord();
    }

    @GetMapping("/demandes")
    public PageDto<DemandeResumeDto> rechercher(@RequestParam(required = false) TypeDemande type,
                                                @RequestParam(required = false) StatutDemande statut,
                                                @RequestParam(required = false) String recherche,
                                                @RequestParam(defaultValue = "0") int page,
                                                @RequestParam(defaultValue = "20") int taille) {
        return demandeFacade.rechercher(type, statut, recherche, page, taille);
    }

    @GetMapping("/demandes/export")
    public ResponseEntity<byte[]> exporter(@RequestParam(required = false) TypeDemande type,
                                           @RequestParam(required = false) StatutDemande statut,
                                           @RequestParam(required = false) String recherche) {
        String nom = "demandes-hidjra-" + LocalDate.now() + ".csv";
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        ContentDisposition.attachment().filename(nom, StandardCharsets.UTF_8).build().toString())
                .contentType(new MediaType("text", "csv", StandardCharsets.UTF_8))
                .body(demandeFacade.exporterCsv(type, statut, recherche));
    }

    @GetMapping("/demandes/{id}")
    public DemandeDetailDto detail(@PathVariable Long id) {
        return demandeFacade.detail(id);
    }

    @PutMapping("/demandes/{id}")
    public DemandeDetailDto mettreAJour(@PathVariable Long id, @Valid @RequestBody DemandeMiseAJourDto dto) {
        return demandeFacade.mettreAJour(id, dto);
    }

    @DeleteMapping("/demandes/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void supprimer(@PathVariable Long id) {
        demandeFacade.supprimer(id);
    }
}
