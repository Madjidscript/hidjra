package com.eburtis.hidjra.repository;

import com.eburtis.hidjra.domain.Demande;
import com.eburtis.hidjra.enums.StatutDemande;
import com.eburtis.hidjra.enums.TypeDemande;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface DemandeRepository extends JpaRepository<Demande, Long>, JpaSpecificationExecutor<Demande> {

    Optional<Demande> findByReference(String reference);

    long countByType(TypeDemande type);

    long countByTypeAndStatut(TypeDemande type, StatutDemande statut);

    long countByStatut(StatutDemande statut);

    long countByDateCreationAfter(LocalDateTime date);

    List<Demande> findTop8ByOrderByDateCreationDesc();
}
