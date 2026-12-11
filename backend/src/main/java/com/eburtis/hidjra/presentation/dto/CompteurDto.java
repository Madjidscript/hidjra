package com.eburtis.hidjra.presentation.dto;

import com.eburtis.hidjra.enums.TypeDemande;

public record CompteurDto(TypeDemande type, String libelle, long total, long nouvelles) {
}
