package com.eburtis.hidjra.presentation.dto;

import com.eburtis.hidjra.domain.Galerie;
import com.eburtis.hidjra.enums.TypeOffre;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record GalerieDto(
        Long id,
        @NotNull(message = "Choisissez Hadj ou Oumra.") TypeOffre type,
        @NotBlank(message = "Le titre est obligatoire.") @Size(max = 200) String titre,
        @Size(max = 200) String lieu,
        @Size(max = 400) String image,
        @Size(max = 500) String lien,
        int ordre,
        boolean actif) {

    public static GalerieDto de(Galerie g) {
        return new GalerieDto(g.getId(), g.getType(), g.getTitre(), g.getLieu(), g.getImage(),
                g.getLien(), g.getOrdre(), g.isActif());
    }
}
