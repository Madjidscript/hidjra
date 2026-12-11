package com.eburtis.hidjra.facade;

import com.eburtis.hidjra.domain.Demande;
import com.eburtis.hidjra.enums.StatutDemande;
import com.eburtis.hidjra.enums.TypeDemande;
import com.eburtis.hidjra.presentation.dto.*;
import com.eburtis.hidjra.service.DemandeService;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

/** Le suivi des demandes par l'agence. */
@Service
public class DemandeFacade {

    private static final DateTimeFormatter FORMAT_DATE = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm");

    private final DemandeService demandeService;
    private final ObjectMapper objectMapper;

    public DemandeFacade(DemandeService demandeService, ObjectMapper objectMapper) {
        this.demandeService = demandeService;
        this.objectMapper = objectMapper;
    }

    @Transactional(readOnly = true)
    public PageDto<DemandeResumeDto> rechercher(TypeDemande type, StatutDemande statut, String recherche, int page, int taille) {
        return PageDto.de(demandeService.rechercher(type, statut, recherche, page, taille), DemandeResumeDto::de);
    }

    @Transactional(readOnly = true)
    public DemandeDetailDto detail(Long id) {
        return enDetail(demandeService.trouver(id));
    }

    @Transactional
    public DemandeDetailDto mettreAJour(Long id, DemandeMiseAJourDto dto) {
        return enDetail(demandeService.mettreAJour(id, dto.statut(), dto.noteInterne()));
    }

    @Transactional
    public void supprimer(Long id) {
        demandeService.supprimer(id);
    }

    @Transactional(readOnly = true)
    public TableauDeBordDto tableauDeBord() {
        List<CompteurDto> parType = Arrays.stream(TypeDemande.values())
                .map(t -> new CompteurDto(t, t.getLibelle(), demandeService.compter(t), demandeService.compterNouvelles(t)))
                .toList();
        return new TableauDeBordDto(
                demandeService.compterNouvelles(null),
                demandeService.compterDepuis(LocalDateTime.now().minusDays(7)),
                demandeService.compterTout(),
                parType,
                demandeService.dernieres().stream().map(DemandeResumeDto::de).toList());
    }

    /**
     * Export pour Excel : séparateur « ; », encodage UTF-8 avec BOM (sinon Excel casse les accents).
     * Une ligne par demande, le formulaire complet dans la dernière colonne.
     */
    @Transactional(readOnly = true)
    public byte[] exporterCsv(TypeDemande type, StatutDemande statut, String recherche) {
        List<Demande> demandes = tout(type, statut, recherche);
        StringBuilder csv = new StringBuilder("﻿");
        csv.append("Référence;Type;Statut;Date;Nom;Téléphone;E-mail;Formulaire;Note interne\n");
        for (Demande d : demandes) {
            String formulaire = lireSections(d.getDonnees()).stream()
                    .flatMap(s -> s.champs() == null ? java.util.stream.Stream.empty() : s.champs().stream())
                    .map(c -> c.libelle() + " : " + c.valeur())
                    .collect(Collectors.joining(" | "));
            csv.append(String.join(";",
                    cellule(d.getReference()), cellule(d.getType().getLibelle()), cellule(d.getStatut().getLibelle()),
                    cellule(d.getDateCreation().format(FORMAT_DATE)), cellule(d.getNom()), cellule(d.getTelephone()),
                    cellule(d.getEmail()), cellule(formulaire), cellule(d.getNoteInterne()))).append('\n');
        }
        return csv.toString().getBytes(java.nio.charset.StandardCharsets.UTF_8);
    }

    private List<Demande> tout(TypeDemande type, StatutDemande statut, String recherche) {
        List<Demande> toutes = new ArrayList<>();
        int page = 0;
        org.springframework.data.domain.Page<Demande> p;
        do {
            p = demandeService.rechercher(type, statut, recherche, page++, 200);
            toutes.addAll(p.getContent());
        } while (p.hasNext());
        return toutes;
    }

    /** Protège la cellule : guillemets doublés, et pas de formule Excel injectée (=, +, -, @). */
    private static String cellule(String valeur) {
        if (valeur == null) return "";
        String v = valeur.replace("\r", " ").replace("\n", " ");
        if (!v.isEmpty() && "=+-@".indexOf(v.charAt(0)) >= 0) v = "'" + v;
        return "\"" + v.replace("\"", "\"\"") + "\"";
    }

    private DemandeDetailDto enDetail(Demande d) {
        return new DemandeDetailDto(d.getId(), d.getReference(), d.getType(), d.getType().getLibelle(),
                d.getStatut(), d.getNom(), d.getTelephone(), d.getEmail(), lireSections(d.getDonnees()),
                d.getResume(), d.getNoteInterne(), d.getDateCreation(), d.getDateModification());
    }

    private List<SectionDto> lireSections(String donnees) {
        try {
            JsonNode sections = objectMapper.readTree(donnees).path("sections");
            return Arrays.asList(objectMapper.treeToValue(sections, SectionDto[].class));
        } catch (Exception e) {
            return List.of();
        }
    }
}
