package com.eburtis.hidjra.presentation.dto;

import java.util.List;
import java.util.Map;

/** Tout ce que le site public lit au chargement. */
public record SiteDto(Map<String, String> parametres, List<FormuleDto> formules,
                      List<ArticleDto> articles, List<GalerieDto> galeries) {
}
