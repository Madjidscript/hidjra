package com.eburtis.hidjra.presentation.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Size;

import java.util.List;

/** Une étape du formulaire (Identité, Coordonnées...) et ses champs remplis. */
public record SectionDto(@Size(max = 200) String titre, @Valid @Size(max = 60) List<ChampDto> champs) {
}
