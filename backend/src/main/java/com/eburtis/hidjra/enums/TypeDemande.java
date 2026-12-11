package com.eburtis.hidjra.enums;

/** Les formulaires du site. Le préfixe sert à composer la référence (ex. HJ27-00012). */
public enum TypeDemande {
    HADJ("HJ", "Préinscription Hadj"),
    OUMRA("OM", "Inscription Oumra"),
    BILLET("BI", "Réservation de billet"),
    CONTACT("CT", "Message de contact");

    private final String prefixe;
    private final String libelle;

    TypeDemande(String prefixe, String libelle) {
        this.prefixe = prefixe;
        this.libelle = libelle;
    }

    public String getPrefixe() {
        return prefixe;
    }

    public String getLibelle() {
        return libelle;
    }
}
