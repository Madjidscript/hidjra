package com.eburtis.hidjra.domain;

import com.eburtis.hidjra.enums.TypeParametre;
import jakarta.persistence.*;

/**
 * Un réglage du site (téléphone, date de départ, RIB...).
 * La clé est fixe : le site la lit. Seule la valeur se modifie depuis l'administration.
 */
@Entity
@Table(name = "parametre")
public class Parametre {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 80)
    private String cle;

    @Column(nullable = false, length = 40)
    private String groupe;

    @Column(nullable = false, length = 160)
    private String libelle;

    @Column(length = 300)
    private String aide;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private TypeParametre type;

    @Column(columnDefinition = "TEXT")
    private String valeur;

    @Column(nullable = false)
    private int ordre;

    /** Vrai : renvoyé au site public. Faux : réservé à l'administration (notifications...). */
    @Column(nullable = false)
    private boolean publie = true;

    public Long getId() { return id; }
    public String getCle() { return cle; }
    public void setCle(String cle) { this.cle = cle; }
    public String getGroupe() { return groupe; }
    public void setGroupe(String groupe) { this.groupe = groupe; }
    public String getLibelle() { return libelle; }
    public void setLibelle(String libelle) { this.libelle = libelle; }
    public String getAide() { return aide; }
    public void setAide(String aide) { this.aide = aide; }
    public TypeParametre getType() { return type; }
    public void setType(TypeParametre type) { this.type = type; }
    public String getValeur() { return valeur; }
    public void setValeur(String valeur) { this.valeur = valeur; }
    public int getOrdre() { return ordre; }
    public void setOrdre(int ordre) { this.ordre = ordre; }
    public boolean isPublie() { return publie; }
    public void setPublie(boolean publie) { this.publie = publie; }
}
