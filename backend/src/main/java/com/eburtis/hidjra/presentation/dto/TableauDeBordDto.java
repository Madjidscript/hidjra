package com.eburtis.hidjra.presentation.dto;

import java.util.List;

public record TableauDeBordDto(long nouvelles, long cetteSemaine, long total,
                               List<CompteurDto> parType, List<DemandeResumeDto> dernieres) {
}
