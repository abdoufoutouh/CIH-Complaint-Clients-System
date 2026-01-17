package com.cih.reclamation_system.backend.service;
import java.util.Collections;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import com.cih.reclamation_system.backend.models.Admin;
import com.cih.reclamation_system.backend.models.Agent;
import com.cih.reclamation_system.backend.models.Client;
import com.cih.reclamation_system.backend.repository.AgentRepo;
import com.cih.reclamation_system.backend.repository.ClientRepo;
import com.cih.reclamation_system.backend.repository.adminrepo;

@Service
public class CustomUserDetailsService implements UserDetailsService {

    @Autowired
    private adminrepo adminRepository;

    @Autowired
    private AgentRepo agentRepository;

    @Autowired
    private ClientRepo clientRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        try {
            String normalizedEmail = email == null ? null : email.trim().toLowerCase();

            Admin admin = adminRepository.findFirstByEmail(normalizedEmail);
            if (admin != null) {
                return new User(admin.getEmail(), admin.getPassword(),
                        Collections.singletonList(new SimpleGrantedAuthority("ROLE_" + admin.getRole().name())));
            }


            Agent agent = agentRepository.findFirstByEmail(normalizedEmail);
            if (agent != null) {
                return new User(agent.getEmail(), agent.getPassword(),
                        Collections.singletonList(new SimpleGrantedAuthority("ROLE_" + agent.getRole().name())));
            }


            Client client = clientRepository.findFirstByEmailIgnoreCase(normalizedEmail);
            if (client == null) {
                // Allow login using personalEmail as username as well
                client = clientRepository.findFirstByPersonalEmailIgnoreCase(normalizedEmail);
            }
            if (client != null) {
                return new User(client.getEmail(), client.getPassword(),
                        Collections.singletonList(new SimpleGrantedAuthority("ROLE_" + client.getRole().name())));
            }

            throw new UsernameNotFoundException("User not found with email: " + normalizedEmail);
        } catch (Exception e) {
            throw new UsernameNotFoundException("Error finding user with email: " + email + " - " + e.getMessage());
        }
    }

    public UserDetails loadUserByEmailAndPassword(String email, String password) throws UsernameNotFoundException {
        try {
            String normalizedEmail = email == null ? null : email.trim().toLowerCase();
            System.out.println("=== DEBUG AUTH ===");
            System.out.println("Email: " + normalizedEmail);
            System.out.println("Password: " + password);
            System.out.println("Password length: " + password.length());
            
            // Chercher dans Admin
            Admin admin = adminRepository.findFirstByEmail(normalizedEmail);
            if (admin != null) {
                System.out.println("Admin trouvé: ID=" + admin.getId() + ", Email=" + admin.getEmail());
                System.out.println("Hash en DB: " + admin.getPassword());
                System.out.println("Hash length: " + admin.getPassword().length());
                System.out.println("Hash starts with: " + admin.getPassword().substring(0, Math.min(10, admin.getPassword().length())));
                
                boolean matches = passwordEncoder.matches(password, admin.getPassword());
                System.out.println("Password matches: " + matches);
                
                if (matches) {
                    return new User(admin.getEmail(), admin.getPassword(),
                            Collections.singletonList(new SimpleGrantedAuthority("ROLE_" + admin.getRole().name())));
                } else {
                    throw new UsernameNotFoundException("Invalid password for admin");
                }
            }

            // Chercher dans Agent
            Agent agent = agentRepository.findFirstByEmail(normalizedEmail);
            if (agent != null) {
                System.out.println("Agent trouvé: " + agent.getEmail());
                System.out.println("Hash en DB: " + agent.getPassword());
                boolean match = passwordEncoder.matches(password, agent.getPassword());
                System.out.println("Password matches: " + match);
                
                if (match) {
                    return new User(agent.getEmail(), agent.getPassword(),
                            Collections.singletonList(new SimpleGrantedAuthority("ROLE_" + agent.getRole().name())));
                } else {
                    throw new UsernameNotFoundException("Invalid password for agent");
                }
            }

            // Chercher dans Client
            Client client = clientRepository.findFirstByEmailIgnoreCase(normalizedEmail);
            if (client == null) {
                client = clientRepository.findFirstByPersonalEmailIgnoreCase(normalizedEmail);
            }
            if (client != null) {
                System.out.println("Client trouvé: " + client.getEmail());
                System.out.println("Hash en DB: " + client.getPassword());
                System.out.println("Client password hash length: " + client.getPassword().length());
                boolean matches = passwordEncoder.matches(password, client.getPassword());
                System.out.println("Password matches: " + matches);
                
                if (matches) {
                    return new User(client.getEmail(), client.getPassword(),
                            Collections.singletonList(new SimpleGrantedAuthority("ROLE_" + client.getRole().name())));
                } else {
                    throw new UsernameNotFoundException("Invalid password for client");
                }
            }

            System.out.println("Aucun utilisateur trouvé");
            throw new UsernameNotFoundException("User not found with email: " + normalizedEmail);
        } catch (Exception e) {
            System.out.println("Exception: " + e.getMessage());
            e.printStackTrace();
            throw new UsernameNotFoundException("Error during authentication: " + e.getMessage());
        }
    }

    public Object getUserByEmail(String email) {
        try {
            String normalizedEmail = email == null ? null : email.trim().toLowerCase();
            // Chercher dans Admin
            Admin admin = adminRepository.findFirstByEmail(normalizedEmail);
            if (admin != null) {
                return admin;
            }

            // Chercher dans Agent
            Agent agent = agentRepository.findFirstByEmail(normalizedEmail);
            if (agent != null) {
                return agent;
            }

            // Chercher dans Client
            Client client = clientRepository.findFirstByEmailIgnoreCase(normalizedEmail);
            if (client == null) {
                client = clientRepository.findFirstByPersonalEmailIgnoreCase(normalizedEmail);
            }
            if (client != null) {
                return client;
            }

            return null;
        } catch (Exception e) {
            return null;
        }
    }
} 