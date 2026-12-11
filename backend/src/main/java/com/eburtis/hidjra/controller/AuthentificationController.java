package com.eburtis.hidjra.controller;

import com.eburtis.hidjra.facade.AuthentificationFacade;
import com.eburtis.hidjra.presentation.dto.*;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
public class AuthentificationController {

    private final AuthentificationFacade authentificationFacade;

    public AuthentificationController(AuthentificationFacade authentificationFacade) {
        this.authentificationFacade = authentificationFacade;
    }

    @PostMapping("/ws/securite/connexion")
    public JetonDto connecter(@Valid @RequestBody ConnexionDto dto, HttpServletRequest requete) {
        return authentificationFacade.connecter(dto, requete.getRemoteAddr());
    }

    @GetMapping("/ws/securite/moi")
    public UtilisateurDto moi() {
        return authentificationFacade.moi();
    }

    @PutMapping("/ws/securite/mot-de-passe")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void changerMotDePasse(@Valid @RequestBody MotDePasseDto dto) {
        authentificationFacade.changerMotDePasse(dto);
    }

    @GetMapping("/ws/admin/comptes")
    public List<UtilisateurDto> listerComptes() {
        return authentificationFacade.listerComptes();
    }

    @PostMapping("/ws/admin/comptes")
    @ResponseStatus(HttpStatus.CREATED)
    public UtilisateurDto creerCompte(@Valid @RequestBody UtilisateurCreationDto dto) {
        return authentificationFacade.creerCompte(dto);
    }

    @PutMapping("/ws/admin/comptes/{id}/basculer")
    public UtilisateurDto basculerCompte(@PathVariable Long id) {
        return authentificationFacade.basculerCompte(id);
    }

    @DeleteMapping("/ws/admin/comptes/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void supprimerCompte(@PathVariable Long id) {
        authentificationFacade.supprimerCompte(id);
    }
}
