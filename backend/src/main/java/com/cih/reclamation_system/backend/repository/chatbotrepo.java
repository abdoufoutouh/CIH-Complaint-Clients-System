package com.cih.reclamation_system.backend.repository;

import com.cih.reclamation_system.backend.models.Chatbot;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;


@Repository
public interface chatbotrepo extends JpaRepository<Chatbot, Long > {

}
