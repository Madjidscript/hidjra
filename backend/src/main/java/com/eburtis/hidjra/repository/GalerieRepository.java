package com.eburtis.hidjra.repository;

import com.eburtis.hidjra.domain.Galerie;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface GalerieRepository extends JpaRepository<Galerie, Long> {

    List<Galerie> findAllByOrderByTypeAscOrdreAsc();

    List<Galerie> findByActifTrueOrderByTypeAscOrdreAsc();
}
