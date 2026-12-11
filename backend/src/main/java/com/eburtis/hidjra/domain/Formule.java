package com.eburtis.hidjra.domain;

import com.eburtis.hidjra.enums.TypeOffre;
import jakarta.persistence.*;

/** Une formule Hadj ou Oumra (Standard, Confort, VIP...). */
@Entity
@Table(name = "formule")
public class Formule {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 10)
    private TypeOffre type;

    @Column(nullable = false, length = 80)
    private String nom;

    @Column(length = 300)
    private String accroche;

    @Column(length = 400)
    private String image;

    /** Tailles de chambre proposées, séparées par des virgules (ex. « 4,3,2 »). */
    @Column(length = 40)
    private String chambres;

    /** Prix « à partir de », en francs CFA. Vide : le site n'affiche pas de prix. */
    private Long prix;

    @Column(nullable = false)
    private boolean vedette;

    @Column(nullable = false)
    private int ordre;

    @Column(nullable = false)
    private boolean actif = true;

    public Long getId() { return id; }
    public TypeOffre getType() { return type; }
    public void setType(TypeOffre type) { this.type = type; }
    public String getNom() { return nom; }
    public void setNom(String nom) { this.nom = nom; }
    public String getAccroche() { return accroche; }
    public void setAccroche(String accroche) { this.accroche = accroche; }
    public String getImage() { return image; }
    public void setImage(String image) { this.image = image; }
    public String getChambres() { return chambres; }
    public void setChambres(String chambres) { this.chambres = chambres; }
    public Long getPrix() { return prix; }
    public void setPrix(Long prix) { this.prix = prix; }
    public boolean isVedette() { return vedette; }
    public void setVedette(boolean vedette) { this.vedette = vedette; }
    public int getOrdre() { return ordre; }
    public void setOrdre(int ordre) { this.ordre = ordre; }
    public boolean isActif() { return actif; }
    public void setActif(boolean actif) { this.actif = actif; }
}
