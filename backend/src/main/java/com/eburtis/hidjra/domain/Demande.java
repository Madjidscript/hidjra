package com.eburtis.hidjra.domain;

import com.eburtis.hidjra.enums.StatutDemande;
import com.eburtis.hidjra.enums.TypeDemande;
import jakarta.persistence.*;

import java.time.LocalDateTime;

/**
 * Une demande envoyée depuis le site.
 * Nom, téléphone et e-mail sont copiés à part pour la recherche et la liste ;
 * le formulaire complet est gardé tel quel en JSON dans « donnees ».
 */
@Entity
@Table(name = "demande")
public class Demande {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 30)
    private String reference;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 10)
    private TypeDemande type;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 15)
    private StatutDemande statut = StatutDemande.NOUVELLE;

    @Column(nullable = false, length = 200)
    private String nom;

    @Column(length = 40)
    private String telephone;

    @Column(length = 160)
    private String email;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String donnees;

    /** Le formulaire en texte lisible (le même que le message WhatsApp). */
    @Column(columnDefinition = "TEXT")
    private String resume;

    @Column(name = "note_interne", columnDefinition = "TEXT")
    private String noteInterne;

    @Column(name = "adresse_ip", length = 60)
    private String adresseIp;

    @Column(name = "date_creation", nullable = false)
    private LocalDateTime dateCreation;

    @Column(name = "date_modification")
    private LocalDateTime dateModification;

    @PrePersist
    void avantCreation() {
        if (dateCreation == null) dateCreation = LocalDateTime.now();
    }

    @PreUpdate
    void avantModification() {
        dateModification = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public String getReference() { return reference; }
    public void setReference(String reference) { this.reference = reference; }
    public TypeDemande getType() { return type; }
    public void setType(TypeDemande type) { this.type = type; }
    public StatutDemande getStatut() { return statut; }
    public void setStatut(StatutDemande statut) { this.statut = statut; }
    public String getNom() { return nom; }
    public void setNom(String nom) { this.nom = nom; }
    public String getTelephone() { return telephone; }
    public void setTelephone(String telephone) { this.telephone = telephone; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getDonnees() { return donnees; }
    public void setDonnees(String donnees) { this.donnees = donnees; }
    public String getResume() { return resume; }
    public void setResume(String resume) { this.resume = resume; }
    public String getNoteInterne() { return noteInterne; }
    public void setNoteInterne(String noteInterne) { this.noteInterne = noteInterne; }
    public String getAdresseIp() { return adresseIp; }
    public void setAdresseIp(String adresseIp) { this.adresseIp = adresseIp; }
    public LocalDateTime getDateCreation() { return dateCreation; }
    public LocalDateTime getDateModification() { return dateModification; }
}
