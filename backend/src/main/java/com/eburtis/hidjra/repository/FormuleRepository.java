package com.eburtis.hidjra.repository;

import com.eburtis.hidjra.domain.Formule;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface FormuleRepository extends JpaRepository<Formule, Long> {

    List<Formule> findAllByOrderByTypeAscOrdreAsc();

    List<Formule> findByActifTrueOrderByTypeAscOrdreAsc();
}
