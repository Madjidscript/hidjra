package com.eburtis.hidjra.domain;

import jakarta.persistence.*;

import java.time.LocalDate;

/** Une actualité affichée sur l'accueil (lien vers l'article complet). */
@Entity
@Table(name = "article")
public class Article {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 300)
    private String titre;

    @Column(name = "date_publication", nullable = false)
    private LocalDate datePublication;

    @Column(length = 400)
    private String image;

    @Column(length = 500)
    private String lien;

    @Column(nullable = false)
    private int ordre;

    @Column(nullable = false)
    private boolean actif = true;

    public Long getId() { return id; }
    public String getTitre() { return titre; }
    public void setTitre(String titre) { this.titre = titre; }
    public LocalDate getDatePublication() { return datePublication; }
    public void setDatePublication(LocalDate datePublication) { this.datePublication = datePublication; }
    public String getImage() { return image; }
    public void setImage(String image) { this.image = image; }
    public String getLien() { return lien; }
    public void setLien(String lien) { this.lien = lien; }
    public int getOrdre() { return ordre; }
    public void setOrdre(int ordre) { this.ordre = ordre; }
    public boolean isActif() { return actif; }
    public void setActif(boolean actif) { this.actif = actif; }
}
