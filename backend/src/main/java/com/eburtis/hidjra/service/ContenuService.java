package com.eburtis.hidjra.service;

import com.eburtis.hidjra.domain.Article;
import com.eburtis.hidjra.domain.Formule;
import com.eburtis.hidjra.domain.Galerie;
import com.eburtis.hidjra.exception.HidjraException;
import com.eburtis.hidjra.presentation.dto.ArticleDto;
import com.eburtis.hidjra.presentation.dto.FormuleDto;
import com.eburtis.hidjra.presentation.dto.GalerieDto;
import com.eburtis.hidjra.repository.ArticleRepository;
import com.eburtis.hidjra.repository.FormuleRepository;
import com.eburtis.hidjra.repository.GalerieRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

/** Formules, actualités et galeries : ce que l'agence met en avant sur le site. */
@Service
public class ContenuService {

    private final FormuleRepository formuleRepository;
    private final ArticleRepository articleRepository;
    private final GalerieRepository galerieRepository;

    public ContenuService(FormuleRepository formuleRepository, ArticleRepository articleRepository,
                          GalerieRepository galerieRepository) {
        this.formuleRepository = formuleRepository;
        this.articleRepository = articleRepository;
        this.galerieRepository = galerieRepository;
    }

    // ------------------------------------------------------------------ Formules

    @Transactional(readOnly = true)
    public List<Formule> listerFormules(boolean actifsSeulement) {
        return actifsSeulement ? formuleRepository.findByActifTrueOrderByTypeAscOrdreAsc()
                : formuleRepository.findAllByOrderByTypeAscOrdreAsc();
    }

    @Transactional
    public Formule enregistrerFormule(Long id, FormuleDto dto) {
        Formule f = id == null ? new Formule()
                : formuleRepository.findById(id).orElseThrow(() -> HidjraException.introuvable("Formule"));
        f.setType(dto.type());
        f.setNom(dto.nom().trim());
        f.setAccroche(nettoyer(dto.accroche()));
        f.setImage(nettoyer(dto.image()));
        f.setChambres(normaliserChambres(dto.chambres()));
        f.setPrix(dto.prix());
        f.setVedette(dto.vedette());
        f.setOrdre(dto.ordre());
        f.setActif(dto.actif());
        return formuleRepository.save(f);
    }

    @Transactional
    public void supprimerFormule(Long id) {
        if (!formuleRepository.existsById(id)) throw HidjraException.introuvable("Formule");
        formuleRepository.deleteById(id);
    }

    /** « 4, 3 ,2 » devient « 4,3,2 » ; tout ce qui n'est pas un nombre de 1 à 9 est écarté. */
    private String normaliserChambres(String chambres) {
        if (chambres == null) return null;
        return Arrays.stream(chambres.split("[,; ]+"))
                .map(String::trim)
                .filter(s -> s.matches("[1-9]"))
                .distinct()
                .collect(Collectors.joining(","));
    }

    // ------------------------------------------------------------------ Actualités

    @Transactional(readOnly = true)
    public List<Article> listerArticles(boolean actifsSeulement) {
        return actifsSeulement ? articleRepository.findByActifTrueOrderByOrdreAscDatePublicationDesc()
                : articleRepository.findAllByOrderByOrdreAscDatePublicationDesc();
    }

    @Transactional
    public Article enregistrerArticle(Long id, ArticleDto dto) {
        Article a = id == null ? new Article()
                : articleRepository.findById(id).orElseThrow(() -> HidjraException.introuvable("Actualité"));
        a.setTitre(dto.titre().trim());
        a.setDatePublication(dto.datePublication());
        a.setImage(nettoyer(dto.image()));
        a.setLien(controlerLien(dto.lien()));
        a.setOrdre(dto.ordre());
        a.setActif(dto.actif());
        return articleRepository.save(a);
    }

    @Transactional
    public void supprimerArticle(Long id) {
        if (!articleRepository.existsById(id)) throw HidjraException.introuvable("Actualité");
        articleRepository.deleteById(id);
    }

    // ------------------------------------------------------------------ Galeries

    @Transactional(readOnly = true)
    public List<Galerie> listerGaleries(boolean actifsSeulement) {
        return actifsSeulement ? galerieRepository.findByActifTrueOrderByTypeAscOrdreAsc()
                : galerieRepository.findAllByOrderByTypeAscOrdreAsc();
    }

    @Transactional
    public Galerie enregistrerGalerie(Long id, GalerieDto dto) {
        Galerie g = id == null ? new Galerie()
                : galerieRepository.findById(id).orElseThrow(() -> HidjraException.introuvable("Galerie"));
        g.setType(dto.type());
        g.setTitre(dto.titre().trim());
        g.setLieu(nettoyer(dto.lieu()));
        g.setImage(nettoyer(dto.image()));
        g.setLien(controlerLien(dto.lien()));
        g.setOrdre(dto.ordre());
        g.setActif(dto.actif());
        return galerieRepository.save(g);
    }

    @Transactional
    public void supprimerGalerie(Long id) {
        if (!galerieRepository.existsById(id)) throw HidjraException.introuvable("Galerie");
        galerieRepository.deleteById(id);
    }

    // ------------------------------------------------------------------ Outils

    private static String nettoyer(String s) {
        return s == null || s.isBlank() ? null : s.trim();
    }

    /** Un lien affiché sur le site doit être une adresse web (pas de « javascript: »...). */
    private static String controlerLien(String lien) {
        String l = nettoyer(lien);
        if (l != null && !l.startsWith("https://") && !l.startsWith("http://") && !l.startsWith("/")) {
            throw HidjraException.invalide("Le lien doit commencer par https:// (ou / pour une page du site).");
        }
        return l;
    }
}
