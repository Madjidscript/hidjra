package com.eburtis.hidjra.service;

import com.eburtis.hidjra.exception.HidjraException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;

/**
 * Range les images envoyées depuis l'administration dans app.stockage.dossier.
 * Elles sont ensuite servies sous /fichiers/... (voir WebConfig).
 * Seules les vraies images JPEG, PNG et WebP sont acceptées : l'en-tête du fichier est vérifié.
 */
@Service
public class FichierService {

    private static final Map<String, String> EXTENSIONS = Map.of(
            "image/jpeg", "jpg",
            "image/png", "png",
            "image/webp", "webp");

    private final Path dossier;
    private final String urlPublique;

    public FichierService(@Value("${app.stockage.dossier}") String dossier,
                          @Value("${app.url-publique}") String urlPublique) throws IOException {
        this.dossier = Path.of(dossier).toAbsolutePath().normalize();
        this.urlPublique = urlPublique.replaceAll("/+$", "");
        Files.createDirectories(this.dossier);
    }

    public Path dossier() {
        return dossier;
    }

    public String enregistrerImage(MultipartFile fichier) {
        if (fichier == null || fichier.isEmpty()) throw HidjraException.invalide("Aucun fichier reçu.");
        try (InputStream flux = fichier.getInputStream()) {
            byte[] debut = flux.readNBytes(12);
            String type = typeReel(debut);
            if (type == null) throw HidjraException.invalide("Format non accepté : envoyez une image JPEG, PNG ou WebP.");
            String nom = UUID.randomUUID().toString().replace("-", "").toLowerCase(Locale.ROOT) + "." + EXTENSIONS.get(type);
            Path cible = dossier.resolve(nom).normalize();
            try (InputStream complet = fichier.getInputStream()) {
                Files.copy(complet, cible, StandardCopyOption.REPLACE_EXISTING);
            }
            return urlPublique + "/fichiers/" + nom;
        } catch (IOException e) {
            throw new IllegalStateException("Impossible d'enregistrer le fichier", e);
        }
    }

    /** Reconnaît le format à ses premiers octets, sans se fier au nom ni au type annoncé. */
    private static String typeReel(byte[] o) {
        if (o.length >= 3 && (o[0] & 0xFF) == 0xFF && (o[1] & 0xFF) == 0xD8 && (o[2] & 0xFF) == 0xFF) return "image/jpeg";
        if (o.length >= 8 && (o[0] & 0xFF) == 0x89 && o[1] == 'P' && o[2] == 'N' && o[3] == 'G') return "image/png";
        if (o.length >= 12 && o[0] == 'R' && o[1] == 'I' && o[2] == 'F' && o[3] == 'F'
                && o[8] == 'W' && o[9] == 'E' && o[10] == 'B' && o[11] == 'P') return "image/webp";
        return null;
    }
}
