package com.eburtis.hidjra.service;

import com.eburtis.hidjra.domain.Parametre;
import com.eburtis.hidjra.exception.HidjraException;
import com.eburtis.hidjra.repository.ParametreRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.*;
import java.util.regex.Pattern;

/** Lit et modifie les réglages du site, en contrôlant chaque valeur selon son type. */
@Service
public class ParametreService {

    private static final Pattern EMAIL = Pattern.compile("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$");
    private static final Pattern TELEPHONE = Pattern.compile("^[+0-9 ().-]{6,25}$");
    private static final int LONGUEUR_MAX = 5000;

    private final ParametreRepository parametreRepository;

    public ParametreService(ParametreRepository parametreRepository) {
        this.parametreRepository = parametreRepository;
    }

    @Transactional(readOnly = true)
    public List<Parametre> lister() {
        return parametreRepository.findAllByOrderByGroupeAscOrdreAsc();
    }

    /** Les réglages envoyés au site public (jamais ceux des notifications). */
    @Transactional(readOnly = true)
    public Map<String, String> listerPublics() {
        Map<String, String> valeurs = new TreeMap<>();
        parametreRepository.findByPublieTrue().forEach(p -> valeurs.put(p.getCle(), p.getValeur() == null ? "" : p.getValeur()));
        return valeurs;
    }

    @Transactional(readOnly = true)
    public String valeur(String cle) {
        return parametreRepository.findByCle(cle).map(Parametre::getValeur).orElse(null);
    }

    public boolean estActif(String cle) {
        return "true".equalsIgnoreCase(valeur(cle));
    }

    /** Valeur de type LISTE découpée en lignes non vides. */
    public List<String> liste(String cle) {
        String v = valeur(cle);
        if (v == null || v.isBlank()) return List.of();
        return Arrays.stream(v.split("\\R")).map(String::trim).filter(s -> !s.isEmpty()).toList();
    }

    /**
     * Enregistre plusieurs valeurs d'un coup. Tout est contrôlé avant d'écrire :
     * une seule valeur fausse et rien n'est modifié.
     */
    @Transactional
    public List<Parametre> modifier(Map<String, String> valeurs) {
        Map<String, Parametre> parCle = new HashMap<>();
        lister().forEach(p -> parCle.put(p.getCle(), p));

        List<String> erreurs = new ArrayList<>();
        Map<Parametre, String> aEcrire = new LinkedHashMap<>();
        valeurs.forEach((cle, brute) -> {
            Parametre p = parCle.get(cle);
            if (p == null) {
                erreurs.add("Paramètre inconnu : " + cle);
                return;
            }
            String valeur = normaliser(p, brute);
            String erreur = controler(p, valeur);
            if (erreur != null) erreurs.add(p.getLibelle() + " : " + erreur);
            else aEcrire.put(p, valeur);
        });
        if (!erreurs.isEmpty()) throw HidjraException.invalide(String.join(" ", erreurs));

        aEcrire.forEach(Parametre::setValeur);
        return lister();
    }

    private String normaliser(Parametre p, String brute) {
        if (brute == null) return "";
        String v = brute.replace("\r\n", "\n").trim();
        return switch (p.getType()) {
            case LISTE -> String.join("\n", Arrays.stream(v.split("\n")).map(String::trim).filter(s -> !s.isEmpty()).toList());
            case BOOLEEN -> String.valueOf("true".equalsIgnoreCase(v));
            case TELEPHONE -> p.getCle().equals("agence.whatsapp") ? v.replaceAll("[^0-9]", "") : v;
            default -> v;
        };
    }

    /** Message d'erreur, ou null si la valeur convient. */
    private String controler(Parametre p, String v) {
        if (v.length() > LONGUEUR_MAX) return "texte trop long.";
        if (v.isEmpty()) {
            // Les liens des réseaux sociaux peuvent rester vides (le site masque l'icône).
            return p.getType() == com.eburtis.hidjra.enums.TypeParametre.URL
                    || p.getType() == com.eburtis.hidjra.enums.TypeParametre.LISTE ? null : "valeur obligatoire.";
        }
        return switch (p.getType()) {
            case DATE -> {
                try {
                    LocalDate.parse(v);
                    yield null;
                } catch (DateTimeParseException e) {
                    yield "date invalide (format AAAA-MM-JJ).";
                }
            }
            case NOMBRE -> v.matches("^-?\\d{1,12}$") ? null : "nombre entier attendu.";
            case EMAIL -> EMAIL.matcher(v).matches() ? null : "adresse e-mail invalide.";
            case TELEPHONE -> TELEPHONE.matcher(v).matches() ? null : "numéro invalide.";
            case URL -> v.startsWith("https://") || v.startsWith("http://") ? null : "le lien doit commencer par https://";
            case LISTE -> p.getCle().equals("notifications.destinataires")
                    && Arrays.stream(v.split("\n")).anyMatch(l -> !EMAIL.matcher(l).matches())
                    ? "une des adresses e-mail est invalide." : null;
            default -> null;
        };
    }
}
