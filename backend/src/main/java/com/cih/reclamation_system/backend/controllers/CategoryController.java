package com.cih.reclamation_system.backend.controllers;

import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.cih.reclamation_system.backend.models.Categorie;

@RestController
@RequestMapping("/api/categories")
@CrossOrigin(origins = "*")
public class CategoryController {

    @GetMapping
    public List<CategoryDTO> getAllCategories() {
        return Arrays.stream(Categorie.values())
                .map(categorie -> {
                    CategoryDTO dto = new CategoryDTO();
                    dto.setValue(categorie.name());
                    dto.setLabel(formatCategoryLabel(categorie.name()));
                    return dto;
                })
                .collect(Collectors.toList());
    }

    private String formatCategoryLabel(String categoryName) {
        // Convertir les noms de catégorie en labels lisibles
        return categoryName
                .replace("_", " ")
                .replace("ProblèmedeVirement", "Problème de Virement")
                .replace("CarteBancaire", "Carte Bancaire")
                .replace("ErreursurCompte", "Erreur sur Compte")
                .replace("ProblémeApplicationMobile", "Problème Application Mobile")
                .replace("Réclamation_Frais_Bancaires", "Réclamation Frais Bancaires")
                .replace("Crédit_Prêt_Personnel", "Crédit Prêt Personnel")
                .replace("ChèqueetCarnetdeChèques", "Chèque et Carnet de Chèques")
                .replace("RetraitDABnonabouti", "Retrait DAB non abouti")
                .replace("Opposition_ou_Contestation", "Opposition ou Contestation")
                .replace("Service_Client_Agence", "Service Client Agence")
                .replace("FraudeouSuspiciondActivitéFrauduleuse", "Fraude ou Suspicion d'Activité Frauduleuse")
                .replace("OuverturedeCompte", "Ouverture de Compte")
                .replace("FermeturedeCompte", "Fermeture de Compte")
                .replace("DocumentManquant", "Document Manquant");
    }

    // Classe DTO pour la réponse
    public static class CategoryDTO {
        private String value;
        private String label;

        public String getValue() {
            return value;
        }

        public void setValue(String value) {
            this.value = value;
        }

        public String getLabel() {
            return label;
        }

        public void setLabel(String label) {
            this.label = label;
        }
    }
} 