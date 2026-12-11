package com.eburtis.hidjra.facade;

import com.eburtis.hidjra.presentation.dto.ArticleDto;
import com.eburtis.hidjra.presentation.dto.FormuleDto;
import com.eburtis.hidjra.presentation.dto.GalerieDto;
import com.eburtis.hidjra.presentation.dto.ParametreDto;
import com.eburtis.hidjra.service.ContenuService;
import com.eburtis.hidjra.service.ParametreService;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;

/** Paramètres, formules, actualités et galeries, côté administration. */
@Service
public class ContenuFacade {

    private final ParametreService parametreService;
    private final ContenuService contenuService;

    public ContenuFacade(ParametreService parametreService, ContenuService contenuService) {
        this.parametreService = parametreService;
        this.contenuService = contenuService;
    }

    public List<ParametreDto> listerParametres() {
        return parametreService.lister().stream().map(ParametreDto::de).toList();
    }

    public List<ParametreDto> modifierParametres(Map<String, String> valeurs) {
        return parametreService.modifier(valeurs).stream().map(ParametreDto::de).toList();
    }

    public List<FormuleDto> listerFormules() {
        return contenuService.listerFormules(false).stream().map(FormuleDto::de).toList();
    }

    public FormuleDto enregistrerFormule(Long id, FormuleDto dto) {
        return FormuleDto.de(contenuService.enregistrerFormule(id, dto));
    }

    public void supprimerFormule(Long id) {
        contenuService.supprimerFormule(id);
    }

    public List<ArticleDto> listerArticles() {
        return contenuService.listerArticles(false).stream().map(ArticleDto::de).toList();
    }

    public ArticleDto enregistrerArticle(Long id, ArticleDto dto) {
        return ArticleDto.de(contenuService.enregistrerArticle(id, dto));
    }

    public void supprimerArticle(Long id) {
        contenuService.supprimerArticle(id);
    }

    public List<GalerieDto> listerGaleries() {
        return contenuService.listerGaleries(false).stream().map(GalerieDto::de).toList();
    }

    public GalerieDto enregistrerGalerie(Long id, GalerieDto dto) {
        return GalerieDto.de(contenuService.enregistrerGalerie(id, dto));
    }

    public void supprimerGalerie(Long id) {
        contenuService.supprimerGalerie(id);
    }
}
