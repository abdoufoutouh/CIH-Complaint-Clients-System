package com.cih.reclamation_system.backend.bootstrap;

import com.cih.reclamation_system.backend.models.Category;
import com.cih.reclamation_system.backend.repository.CategoryRepository;
import com.cih.reclamation_system.backend.models.Categorie;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Slf4j
@Configuration
@RequiredArgsConstructor
public class CategorySeeder {

    private final CategoryRepository categoryRepository;

    @Bean
    ApplicationRunner seedCategoriesFromEnum() {
        return args -> {
            int created = 0, existing = 0;
            for (Categorie c : Categorie.values()) {
                String code = c.name();
                if (categoryRepository.existsByCodeIgnoreCase(code)) {
                    existing++;
                    continue;
                }
                Category cat = Category.builder()
                        .code(code)
                        .label(code)      // tu peux changer plus tard si besoin d’un libellé UX
                        .active(true)
                        .system(true)
                        .build();
                categoryRepository.save(cat);
                created++;
            }
            log.info("[CategorySeeder] categories seeded - created={}, existing={}", created, existing);
        };
    }
}
