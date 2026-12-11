package com.eburtis.hidjra.enums;

/** Suivi d'une demande par l'agence. */
public enum StatutDemande {
    NOUVELLE("Nouvelle"),
    EN_COURS("En cours"),
    TRAITEE("Traitée"),
    ANNULEE("Annulée");

    private final String libelle;

    StatutDemande(String libelle) {
        this.libelle = libelle;
    }

    public String getLibelle() {
        return libelle;
    }
}
