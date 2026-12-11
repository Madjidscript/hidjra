package com.eburtis.hidjra;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * Le parcours de bout en bout, sur une base H2 en mémoire :
 * le site lit ses réglages, un pèlerin dépose une demande, l'agence se connecte,
 * la retrouve, la traite et modifie les réglages.
 */
@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:hidjra-test;MODE=PostgreSQL;DATABASE_TO_LOWER=TRUE;DEFAULT_NULL_ORDERING=HIGH",
        "spring.datasource.username=sa",
        "spring.datasource.password=",
        "app.admin.email=test@hidjra.local",
        "app.admin.mot-de-passe=MotDePasseTest1",
        "app.demandes.limite-par-heure=50",
        "app.stockage.dossier=build/fichiers-test",
})
@AutoConfigureMockMvc
class ParcoursCompletTest {

    @Autowired
    private MockMvc mvc;

    @Autowired
    private ObjectMapper json;

    private static final String DEMANDE_HADJ = """
            {"type":"HADJ","nom":"KONE Aminata","telephone":"07 08 62 30 02","email":"aminata@example.com",
             "sections":[{"titre":"Identité","champs":[{"libelle":"Nom","valeur":"KONE"},{"libelle":"Prénoms","valeur":"Aminata"}]}],
             "resume":"*Identité*\\n• Nom : KONE"}
            """;

    @Test
    void parcoursComplet() throws Exception {
        // 1. Le site lit ses réglages : les valeurs publiques, jamais les notifications.
        mvc.perform(get("/ws/public/site"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.parametres['agence.whatsapp']").value("2250787412899"))
                .andExpect(jsonPath("$.parametres['sequestre.rib']").value("01015-004959524402-61"))
                .andExpect(jsonPath("$.parametres['notifications.destinataires']").doesNotExist())
                .andExpect(jsonPath("$.formules", hasSize(6)))
                .andExpect(jsonPath("$.galeries", hasSize(9)));

        // 2. Un pèlerin dépose une préinscription.
        String recu = mvc.perform(post("/ws/public/demandes").contentType(MediaType.APPLICATION_JSON).content(DEMANDE_HADJ))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.reference", matchesPattern("HJ\\d{2}-\\d{5}")))
                .andReturn().getResponse().getContentAsString();
        String reference = json.readTree(recu).get("reference").asText();

        // Sans téléphone ni e-mail : refusée. Champ piège rempli : ignorée en silence.
        mvc.perform(post("/ws/public/demandes").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"type\":\"CONTACT\",\"nom\":\"X\"}"))
                .andExpect(status().isBadRequest());
        mvc.perform(post("/ws/public/demandes").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"type\":\"CONTACT\",\"nom\":\"Robot\",\"telephone\":\"0102030405\",\"siteWeb\":\"spam\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.reference").value("--"));

        // 3. L'administration est fermée sans jeton.
        mvc.perform(get("/ws/admin/demandes")).andExpect(status().isUnauthorized());
        mvc.perform(post("/ws/securite/connexion").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"test@hidjra.local\",\"motDePasse\":\"faux\"}"))
                .andExpect(status().isUnauthorized());

        String connexion = mvc.perform(post("/ws/securite/connexion").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"test@hidjra.local\",\"motDePasse\":\"MotDePasseTest1\"}"))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        String jeton = "Bearer " + json.readTree(connexion).get("jeton").asText();

        // 4. L'agence retrouve la demande et la traite.
        String liste = mvc.perform(get("/ws/admin/demandes").param("type", "HADJ").header("Authorization", jeton))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.total").value(1))
                .andExpect(jsonPath("$.elements[0].reference").value(reference))
                .andReturn().getResponse().getContentAsString();
        long id = json.readTree(liste).at("/elements/0/id").asLong();

        mvc.perform(get("/ws/admin/demandes/" + id).header("Authorization", jeton))
                .andExpect(jsonPath("$.sections[0].champs[1].valeur").value("Aminata"));
        mvc.perform(put("/ws/admin/demandes/" + id).header("Authorization", jeton)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"statut\":\"EN_COURS\",\"noteInterne\":\"Rappelée le 12/12\"}"))
                .andExpect(jsonPath("$.statut").value("EN_COURS"));
        mvc.perform(get("/ws/admin/tableau-de-bord").header("Authorization", jeton))
                .andExpect(jsonPath("$.total").value(1));
        mvc.perform(get("/ws/admin/demandes/export").header("Authorization", jeton))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString(reference)));

        // 5. Réglages : une valeur fausse bloque tout, une valeur juste est servie au site.
        mvc.perform(put("/ws/admin/parametres").header("Authorization", jeton).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"hadj.depart\":\"01/05/2027\",\"agence.email\":\"contact@hidjravoyages.com\"}"))
                .andExpect(status().isBadRequest());
        mvc.perform(put("/ws/admin/parametres").header("Authorization", jeton).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"hadj.depart\":\"2027-05-03\",\"hadj.inscriptions_ouvertes\":\"false\"}"))
                .andExpect(status().isOk());
        mvc.perform(get("/ws/public/site"))
                .andExpect(jsonPath("$.parametres['hadj.depart']").value("2027-05-03"))
                .andExpect(jsonPath("$.parametres['agence.email']").value("infos@hidjravoyages.com"));

        // Préinscriptions fermées : le formulaire Hadj est refusé.
        mvc.perform(post("/ws/public/demandes").contentType(MediaType.APPLICATION_JSON).content(DEMANDE_HADJ))
                .andExpect(status().isConflict());

        // 6. Une formule désactivée disparaît du site.
        String formules = mvc.perform(get("/ws/admin/formules").header("Authorization", jeton))
                .andReturn().getResponse().getContentAsString();
        JsonNode premiere = json.readTree(formules).get(0);
        ((com.fasterxml.jackson.databind.node.ObjectNode) premiere).put("actif", false).put("prix", 4500000);
        mvc.perform(put("/ws/admin/formules/" + premiere.get("id").asLong()).header("Authorization", jeton)
                        .contentType(MediaType.APPLICATION_JSON).content(premiere.toString()))
                .andExpect(jsonPath("$.prix").value(4500000));
        mvc.perform(get("/ws/public/site")).andExpect(jsonPath("$.formules", hasSize(5)));

        // 7. Images : un faux fichier est refusé, un vrai PNG est accepté.
        mvc.perform(multipart("/ws/admin/fichiers").file(new MockMultipartFile("fichier", "x.png", "image/png", "<svg/>".getBytes()))
                        .header("Authorization", jeton))
                .andExpect(status().isBadRequest());
        byte[] png = {(byte) 0x89, 'P', 'N', 'G', 0x0D, 0x0A, 0x1A, 0x0A, 0, 0, 0, 0};
        mvc.perform(multipart("/ws/admin/fichiers").file(new MockMultipartFile("fichier", "x.png", "image/png", png))
                        .header("Authorization", jeton))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.url", containsString("/fichiers/")));
    }
}
