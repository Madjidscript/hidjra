package com.eburtis.hidjra.repository;

import com.eburtis.hidjra.domain.Article;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ArticleRepository extends JpaRepository<Article, Long> {

    List<Article> findAllByOrderByOrdreAscDatePublicationDesc();

    List<Article> findByActifTrueOrderByOrdreAscDatePublicationDesc();
}
