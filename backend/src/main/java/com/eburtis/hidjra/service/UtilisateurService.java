package com.eburtis.hidjra.service;

import com.eburtis.hidjra.domain.Utilisateur;
import com.eburtis.hidjra.exception.HidjraException;
import com.eburtis.hidjra.repository.UtilisateurRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class UtilisateurService {

    private final UtilisateurRepository utilisateurRepository;
    private final PasswordEncoder passwordEncoder;

    public UtilisateurService(UtilisateurRepository utilisateurRepository, PasswordEncoder passwordEncoder) {
        this.utilisateurRepository = utilisateurRepository;
        this.passwordEncoder = passwordEncoder;
    }

    /** Vérifie les identifiants. Le message est le même que le compte existe ou non. */
    @Transactional
    public Utilisateur authentifier(String email, String motDePasse) {
        Utilisateur u = utilisateurRepository.findByEmailIgnoreCase(email.trim())
                .filter(Utilisateur::isActif)
                .filter(x -> passwordEncoder.matches(motDePasse, x.getMotDePasse()))
                .orElseThrow(() -> new HidjraException(HttpStatus.UNAUTHORIZED, "E-mail ou mot de passe incorrect."));
        u.setDerniereConnexion(LocalDateTime.now());
        return u;
    }

    @Transactional(readOnly = true)
    public Utilisateur trouver(Long id) {
        return utilisateurRepository.findById(id).orElseThrow(() -> HidjraException.introuvable("Compte"));
    }

    @Transactional(readOnly = true)
    public List<Utilisateur> lister() {
        return utilisateurRepository.findAll();
    }

    @Transactional
    public Utilisateur creer(String nom, String email, String motDePasse) {
        if (utilisateurRepository.existsByEmailIgnoreCase(email.trim())) {
            throw HidjraException.invalide("Un compte existe déjà avec cet e-mail.");
        }
        Utilisateur u = new Utilisateur();
        u.setNom(nom.trim());
        u.setEmail(email.trim().toLowerCase());
        u.setMotDePasse(passwordEncoder.encode(motDePasse));
        u.setActif(true);
        return utilisateurRepository.save(u);
    }

    @Transactional
    public void changerMotDePasse(Long id, String actuel, String nouveau) {
        Utilisateur u = trouver(id);
        if (!passwordEncoder.matches(actuel, u.getMotDePasse())) {
            throw HidjraException.invalide("Le mot de passe actuel est incorrect.");
        }
        u.setMotDePasse(passwordEncoder.encode(nouveau));
    }

    @Transactional
    public Utilisateur basculerActif(Long id, Long idConnecte) {
        if (id.equals(idConnecte)) throw HidjraException.invalide("Vous ne pouvez pas désactiver votre propre compte.");
        Utilisateur u = trouver(id);
        u.setActif(!u.isActif());
        return u;
    }

    @Transactional
    public void supprimer(Long id, Long idConnecte) {
        if (id.equals(idConnecte)) throw HidjraException.invalide("Vous ne pouvez pas supprimer votre propre compte.");
        utilisateurRepository.delete(trouver(id));
    }

    @Transactional(readOnly = true)
    public boolean aucunCompte() {
        return utilisateurRepository.count() == 0;
    }
}
