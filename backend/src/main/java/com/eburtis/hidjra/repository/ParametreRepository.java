package com.eburtis.hidjra.repository;

import com.eburtis.hidjra.domain.Parametre;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ParametreRepository extends JpaRepository<Parametre, Long> {

    Optional<Parametre> findByCle(String cle);

    List<Parametre> findAllByOrderByGroupeAscOrdreAsc();

    List<Parametre> findByPublieTrue();
}
