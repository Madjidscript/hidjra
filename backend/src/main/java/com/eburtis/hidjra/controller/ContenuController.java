package com.eburtis.hidjra.controller;

import com.eburtis.hidjra.facade.ContenuFacade;
import com.eburtis.hidjra.presentation.dto.*;
import com.eburtis.hidjra.service.FichierService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

/** Tout ce que l'agence peut régler sur le site depuis l'administration. */
@RestController
@RequestMapping("/ws/admin")
public class ContenuController {

    private final ContenuFacade contenuFacade;
    private final FichierService fichierService;

    public ContenuController(ContenuFacade contenuFacade, FichierService fichierService) {
        this.contenuFacade = contenuFacade;
        this.fichierService = fichierService;
    }

    // ------------------------------------------------------------------ Paramètres

    @GetMapping("/parametres")
    public List<ParametreDto> listerParametres() {
        return contenuFacade.listerParametres();
    }

    /** Corps : { "agence.email": "...", "hadj.depart": "2027-05-01", ... } */
    @PutMapping("/parametres")
    public List<ParametreDto> modifierParametres(@RequestBody Map<String, String> valeurs) {
        return contenuFacade.modifierParametres(valeurs);
    }

    // ------------------------------------------------------------------ Formules

    @GetMapping("/formules")
    public List<FormuleDto> listerFormules() {
        return contenuFacade.listerFormules();
    }

    @PostMapping("/formules")
    @ResponseStatus(HttpStatus.CREATED)
    public FormuleDto creerFormule(@Valid @RequestBody FormuleDto dto) {
        return contenuFacade.enregistrerFormule(null, dto);
    }

    @PutMapping("/formules/{id}")
    public FormuleDto modifierFormule(@PathVariable Long id, @Valid @RequestBody FormuleDto dto) {
        return contenuFacade.enregistrerFormule(id, dto);
    }

    @DeleteMapping("/formules/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void supprimerFormule(@PathVariable Long id) {
        contenuFacade.supprimerFormule(id);
    }

    // ------------------------------------------------------------------ Actualités

    @GetMapping("/articles")
    public List<ArticleDto> listerArticles() {
        return contenuFacade.listerArticles();
    }

    @PostMapping("/articles")
    @ResponseStatus(HttpStatus.CREATED)
    public ArticleDto creerArticle(@Valid @RequestBody ArticleDto dto) {
        return contenuFacade.enregistrerArticle(null, dto);
    }

    @PutMapping("/articles/{id}")
    public ArticleDto modifierArticle(@PathVariable Long id, @Valid @RequestBody ArticleDto dto) {
        return contenuFacade.enregistrerArticle(id, dto);
    }

    @DeleteMapping("/articles/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void supprimerArticle(@PathVariable Long id) {
        contenuFacade.supprimerArticle(id);
    }

    // ------------------------------------------------------------------ Galeries

    @GetMapping("/galeries")
    public List<GalerieDto> listerGaleries() {
        return contenuFacade.listerGaleries();
    }

    @PostMapping("/galeries")
    @ResponseStatus(HttpStatus.CREATED)
    public GalerieDto creerGalerie(@Valid @RequestBody GalerieDto dto) {
        return contenuFacade.enregistrerGalerie(null, dto);
    }

    @PutMapping("/galeries/{id}")
    public GalerieDto modifierGalerie(@PathVariable Long id, @Valid @RequestBody GalerieDto dto) {
        return contenuFacade.enregistrerGalerie(id, dto);
    }

    @DeleteMapping("/galeries/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void supprimerGalerie(@PathVariable Long id) {
        contenuFacade.supprimerGalerie(id);
    }

    // ------------------------------------------------------------------ Images

    @PostMapping("/fichiers")
    @ResponseStatus(HttpStatus.CREATED)
    public FichierDto envoyerImage(@RequestParam("fichier") MultipartFile fichier) {
        return new FichierDto(fichierService.enregistrerImage(fichier));
    }
}
