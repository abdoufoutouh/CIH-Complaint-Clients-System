package com.cih.reclamation_system.backend.repository;

import com.cih.reclamation_system.backend.models.Groupe;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface GroupeRepo extends JpaRepository<Groupe, Long> {

    @EntityGraph(attributePaths = {"categories"})
    @Query("""
           select g from Groupe g
           left join fetch g.categories
           where g.id = :id
           """)
    Optional<Groupe> findByIdFetchCategories(@Param("id") Long id);

    @EntityGraph(attributePaths = {"categories"})
    @Query("""
           select distinct g from Groupe g
           left join fetch g.categories
           """)
    List<Groupe> findAllFetchCategories();
}
