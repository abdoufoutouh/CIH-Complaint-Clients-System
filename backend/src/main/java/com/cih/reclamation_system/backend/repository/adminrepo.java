package com.cih.reclamation_system.backend.repository;
import com.cih.reclamation_system.backend.models.Admin;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface adminrepo extends JpaRepository<Admin, Long >{
    Admin findFirstByEmail(String email);
    List<Admin> findAllByEmail(String email);
}
