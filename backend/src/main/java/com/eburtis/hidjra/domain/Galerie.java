package com.eburtis.hidjra.domain;

import com.eburtis.hidjra.enums.TypeOffre;
import jakarta.persistence.*;

/** Une édition passée (Hadj 2025, Oumra Ramadan 2024...) avec le lien vers ses photos. */
@Entity
@Table(name = "galerie")
public class Galerie {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 10)
    private TypeOffre type;

    @Column(nullable = false, length = 200)
    private String titre;

    @Column(length = 200)
    private String lieu;

    @Column(length = 400)
    private String image;

    @Column(length = 500)
    private String lien;

    @Column(nullable = false)
    private int ordre;

    @Column(nullable = false)
    private boolean actif = true;

    public Long getId() { return id; }
    public TypeOffre getType() { return type; }
    public void setType(TypeOffre type) { this.type = type; }
    public String getTitre() { return titre; }
    public void setTitre(String titre) { this.titre = titre; }
    public String getLieu() { return lieu; }
    public void setLieu(String lieu) { this.lieu = lieu; }
    public String getImage() { return image; }
    public void setImage(String image) { this.image = image; }
    public String getLien() { return lien; }
    public void setLien(String lien) { this.lien = lien; }
    public int getOrdre() { return ordre; }
    public void setOrdre(int ordre) { this.ordre = ordre; }
    public boolean isActif() { return actif; }
    public void setActif(boolean actif) { this.actif = actif; }
}
