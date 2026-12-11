package com.eburtis.hidjra.service;

import com.eburtis.hidjra.domain.Demande;
import com.eburtis.hidjra.enums.StatutDemande;
import com.eburtis.hidjra.enums.TypeDemande;
import com.eburtis.hidjra.exception.HidjraException;
import com.eburtis.hidjra.repository.DemandeRepository;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.Year;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
public class DemandeService {

    private final DemandeRepository demandeRepository;

    public DemandeService(DemandeRepository demandeRepository) {
        this.demandeRepository = demandeRepository;
    }

    /**
     * Enregistre la demande puis lui donne sa référence lisible, construite sur son numéro :
     * HJ27-00012 = 12e demande, préinscription Hadj, reçue en 2027.
     */
    @Transactional
    public Demande creer(Demande demande) {
        demande.setReference("TMP-" + UUID.randomUUID().toString().substring(0, 20));
        demande.setStatut(StatutDemande.NOUVELLE);
        Demande enregistree = demandeRepository.saveAndFlush(demande);
        String annee = String.valueOf(Year.now().getValue()).substring(2);
        enregistree.setReference(String.format("%s%s-%05d", enregistree.getType().getPrefixe(), annee, enregistree.getId()));
        return enregistree;
    }

    @Transactional(readOnly = true)
    public Page<Demande> rechercher(TypeDemande type, StatutDemande statut, String recherche, int page, int taille) {
        Specification<Demande> filtre = (racine, requete, cb) -> {
            List<Predicate> conditions = new ArrayList<>();
            if (type != null) conditions.add(cb.equal(racine.get("type"), type));
            if (statut != null) conditions.add(cb.equal(racine.get("statut"), statut));
            if (recherche != null && !recherche.isBlank()) {
                String motif = "%" + recherche.trim().toLowerCase() + "%";
                conditions.add(cb.or(
                        cb.like(cb.lower(racine.get("nom")), motif),
                        cb.like(cb.lower(racine.get("reference")), motif),
                        cb.like(cb.lower(racine.get("email")), motif),
                        cb.like(racine.get("telephone"), motif)));
            }
            return cb.and(conditions.toArray(Predicate[]::new));
        };
        PageRequest pagination = PageRequest.of(Math.max(page, 0), Math.min(Math.max(taille, 1), 200),
                Sort.by(Sort.Direction.DESC, "dateCreation"));
        return demandeRepository.findAll(filtre, pagination);
    }

    @Transactional(readOnly = true)
    public Demande trouver(Long id) {
        return demandeRepository.findById(id).orElseThrow(() -> HidjraException.introuvable("Demande"));
    }

    @Transactional
    public Demande mettreAJour(Long id, StatutDemande statut, String noteInterne) {
        Demande d = trouver(id);
        d.setStatut(statut);
        d.setNoteInterne(noteInterne == null || noteInterne.isBlank() ? null : noteInterne.trim());
        return demandeRepository.save(d);
    }

    @Transactional
    public void supprimer(Long id) {
        demandeRepository.delete(trouver(id));
    }

    @Transactional(readOnly = true)
    public long compter(TypeDemande type) {
        return demandeRepository.countByType(type);
    }

    @Transactional(readOnly = true)
    public long compterNouvelles(TypeDemande type) {
        return type == null ? demandeRepository.countByStatut(StatutDemande.NOUVELLE)
                : demandeRepository.countByTypeAndStatut(type, StatutDemande.NOUVELLE);
    }

    @Transactional(readOnly = true)
    public long compterDepuis(LocalDateTime date) {
        return demandeRepository.countByDateCreationAfter(date);
    }

    @Transactional(readOnly = true)
    public long compterTout() {
        return demandeRepository.count();
    }

    @Transactional(readOnly = true)
    public List<Demande> dernieres() {
        return demandeRepository.findTop8ByOrderByDateCreationDesc();
    }
}
