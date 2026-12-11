package com.eburtis.hidjra.enums;

/** Indique comment saisir et contrôler la valeur d'un paramètre. */
public enum TypeParametre {
    TEXTE,
    TEXTE_LONG,
    /** Une valeur par ligne. */
    LISTE,
    /** Au format AAAA-MM-JJ. */
    DATE,
    NOMBRE,
    /** « true » ou « false ». */
    BOOLEEN,
    EMAIL,
    TELEPHONE,
    URL
}
