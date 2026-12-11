package com.eburtis.hidjra.presentation.dto;

import com.eburtis.hidjra.domain.Formule;
import com.eburtis.hidjra.enums.TypeOffre;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

public record FormuleDto(
        Long id,
        @NotNull(message = "Choisissez Hadj ou Oumra.") TypeOffre type,
        @NotBlank(message = "Le nom est obligatoire.") @Size(max = 80) String nom,
        @Size(max = 300) String accroche,
        @Size(max = 400) String image,
        @Size(max = 40) String chambres,
        @PositiveOrZero(message = "Le prix doit être positif.") Long prix,
        boolean vedette,
        int ordre,
        boolean actif) {

    public static FormuleDto de(Formule f) {
        return new FormuleDto(f.getId(), f.getType(), f.getNom(), f.getAccroche(), f.getImage(),
                f.getChambres(), f.getPrix(), f.isVedette(), f.getOrdre(), f.isActif());
    }
}
