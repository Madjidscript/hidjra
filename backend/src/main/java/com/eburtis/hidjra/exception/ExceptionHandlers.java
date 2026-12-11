package com.eburtis.hidjra.exception;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import org.springframework.web.servlet.resource.NoResourceFoundException;

import java.util.LinkedHashMap;
import java.util.Map;

@RestControllerAdvice
public class ExceptionHandlers {

    private static final Logger LOG = LoggerFactory.getLogger(ExceptionHandlers.class);

    @ExceptionHandler(HidjraException.class)
    public ResponseEntity<ApplicationErreur> metier(HidjraException e) {
        return reponse(e.getStatut(), e.getMessage(), null);
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApplicationErreur> validation(MethodArgumentNotValidException e) {
        Map<String, String> champs = new LinkedHashMap<>();
        e.getBindingResult().getFieldErrors().forEach(f -> champs.putIfAbsent(f.getField(), f.getDefaultMessage()));
        return reponse(HttpStatus.BAD_REQUEST, "Certains champs sont invalides.", champs);
    }

    @ExceptionHandler({HttpMessageNotReadableException.class, MethodArgumentTypeMismatchException.class})
    public ResponseEntity<ApplicationErreur> illisible(Exception e) {
        return reponse(HttpStatus.BAD_REQUEST, "Requête mal formée.", null);
    }

    @ExceptionHandler(MaxUploadSizeExceededException.class)
    public ResponseEntity<ApplicationErreur> tropLourd(MaxUploadSizeExceededException e) {
        return reponse(HttpStatus.PAYLOAD_TOO_LARGE, "Le fichier dépasse 8 Mo.", null);
    }

    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<ApplicationErreur> interdit(AccessDeniedException e) {
        return reponse(HttpStatus.FORBIDDEN, "Accès refusé.", null);
    }

    @ExceptionHandler(NoResourceFoundException.class)
    public ResponseEntity<ApplicationErreur> absent(NoResourceFoundException e) {
        return reponse(HttpStatus.NOT_FOUND, "Ressource introuvable.", null);
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApplicationErreur> inattendue(Exception e) {
        LOG.error("Erreur inattendue", e);
        return reponse(HttpStatus.INTERNAL_SERVER_ERROR, "Une erreur est survenue. Réessayez dans un instant.", null);
    }

    private ResponseEntity<ApplicationErreur> reponse(HttpStatus statut, String message, Map<String, String> champs) {
        return ResponseEntity.status(statut).body(new ApplicationErreur(statut.value(), message, champs));
    }
}
