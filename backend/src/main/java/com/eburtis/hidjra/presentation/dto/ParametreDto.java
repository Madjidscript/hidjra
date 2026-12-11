package com.eburtis.hidjra.presentation.dto;

import com.eburtis.hidjra.domain.Parametre;
import com.eburtis.hidjra.enums.TypeParametre;

public record ParametreDto(String cle, String groupe, String libelle, String aide,
                           TypeParametre type, String valeur, int ordre, boolean publie) {

    public static ParametreDto de(Parametre p) {
        return new ParametreDto(p.getCle(), p.getGroupe(), p.getLibelle(), p.getAide(),
                p.getType(), p.getValeur(), p.getOrdre(), p.isPublie());
    }
}
