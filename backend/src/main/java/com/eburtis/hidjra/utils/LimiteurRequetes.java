package com.eburtis.hidjra.utils;

import java.time.Duration;
import java.time.Instant;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Compte les tentatives par clé (adresse IP...) sur une fenêtre glissante.
 * En mémoire : suffisant pour un seul serveur, remis à zéro au redémarrage.
 */
public class LimiteurRequetes {

    private final int maximum;
    private final Duration fenetre;
    private final Map<String, Deque<Instant>> tentatives = new ConcurrentHashMap<>();

    public LimiteurRequetes(int maximum, Duration fenetre) {
        this.maximum = maximum;
        this.fenetre = fenetre;
    }

    /** Vrai si la tentative est acceptée (et alors comptée). */
    public boolean autoriser(String cle) {
        Instant maintenant = Instant.now();
        Instant limite = maintenant.minus(fenetre);
        Deque<Instant> file = tentatives.computeIfAbsent(cle, k -> new ArrayDeque<>());
        synchronized (file) {
            while (!file.isEmpty() && file.peekFirst().isBefore(limite)) file.pollFirst();
            if (file.size() >= maximum) return false;
            file.addLast(maintenant);
        }
        // Ménage de temps en temps pour ne pas garder des milliers d'adresses.
        if (tentatives.size() > 5000) {
            tentatives.entrySet().removeIf(e -> {
                synchronized (e.getValue()) {
                    return e.getValue().isEmpty() || e.getValue().peekLast().isBefore(limite);
                }
            });
        }
        return true;
    }
}
