package com.eburtis.hidjra.presentation.dto;

import com.eburtis.hidjra.domain.Article;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record ArticleDto(
        Long id,
        @NotBlank(message = "Le titre est obligatoire.") @Size(max = 300) String titre,
        @NotNull(message = "La date est obligatoire.") LocalDate datePublication,
        @Size(max = 400) String image,
        @Size(max = 500) String lien,
        int ordre,
        boolean actif) {

    public static ArticleDto de(Article a) {
        return new ArticleDto(a.getId(), a.getTitre(), a.getDatePublication(), a.getImage(),
                a.getLien(), a.getOrdre(), a.isActif());
    }
}
