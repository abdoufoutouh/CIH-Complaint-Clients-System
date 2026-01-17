package com.cih.reclamation_system.backend.repository;

import com.cih.reclamation_system.backend.models.Category;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface CategoryRepository extends JpaRepository<Category, Long> {

    boolean existsByCodeIgnoreCase(String code);
    boolean existsByCodeIgnoreCaseAndActiveTrue(String code);

    @EntityGraph(attributePaths = "groupe")
    Optional<Category> findByCodeIgnoreCase(String code);
}
