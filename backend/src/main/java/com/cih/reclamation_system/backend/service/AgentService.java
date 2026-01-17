package com.cih.reclamation_system.backend.service;

import com.cih.reclamation_system.backend.models.Agent;
import com.cih.reclamation_system.backend.models.Disponibilite;
import com.cih.reclamation_system.backend.models.Role;
import com.cih.reclamation_system.backend.repository.AgentRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AgentService {
    @Autowired
    private AgentRepo agentRepo;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private EmailService emailService;

    public Agent createAgentAndEmailPassword(Agent agent) throws Exception {
        String plainPassword = PasswordUtil.generateSecurePassword(12);
        String hashed = passwordEncoder.encode(plainPassword);
        agent.setPassword(hashed);
        agent.setRole(Role.AGENT);
        if (agent.getDisponibilite() == null) agent.setDisponibilite(Disponibilite.DISPONIBLE);
        agent.setMustChangePassword(true);
        Agent saved = agentRepo.save(agent);
        String agentName = (agent.getPrenom() != null ? agent.getPrenom() : "") + " " + (agent.getNom() != null ? agent.getNom() : "");
        System.out.println("[AgentService] Created agent id=" + saved.getId() + ", email=" + agent.getEmail());
        try {
            // Send styled HTML welcome email with logo/colors
            System.out.println("[AgentService] Sending styled welcome email to " + agent.getEmail());
            emailService.sendAgentWelcomeEmail(agent.getEmail(), agentName.trim(), agent.getEmail(), plainPassword);
            System.out.println("[AgentService] Styled email dispatched to " + agent.getEmail());
        } catch (Exception mailEx) {
            // Do not fail agent creation if email fails; log and continue
            // In production, use a proper logger
            System.err.println("Failed to send password email: " + mailEx.getMessage());
        }
        return saved;
    }
}
