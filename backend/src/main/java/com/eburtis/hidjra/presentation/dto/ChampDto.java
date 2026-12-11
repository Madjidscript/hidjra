package com.eburtis.hidjra.presentation.dto;

import jakarta.validation.constraints.Size;

/** Une ligne du formulaire : « Téléphone : 07 08 ... ». */
public record ChampDto(@Size(max = 200) String libelle, @Size(max = 4000) String valeur) {
}
