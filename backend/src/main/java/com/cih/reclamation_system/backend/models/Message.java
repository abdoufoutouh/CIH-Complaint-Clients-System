package com.cih.reclamation_system.backend.models;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Table(
        name = "message",
        indexes = {
                @Index(name = "idx_message_reclamation_created_at", columnList = "reclamation_id, created_at"),
                @Index(name = "idx_message_reclamation_read_agent",  columnList = "reclamation_id, read_by_agent"),
                @Index(name = "idx_message_reclamation_read_client", columnList = "reclamation_id, read_by_client")
        }
)
@Data
public class Message {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "reclamation_id", nullable = false)
    private Reclamation reclamation;

    @Enumerated(EnumType.STRING)
    @Column(name = "sender_type", nullable = false, length = 16)
    private senderType senderType;

    @Column(name = "sender_id", nullable = false)
    private Long senderId;

    @Column(name = "subject", nullable = false, length = 150)
    private String subject;

    @Column(name = "body", nullable = false, length = 4000)
    private String body;

    @Column(name = "attachment_url", length = 255)
    private String attachmentUrl;

    @Column(name = "attachment_file_name", length = 255)
    private String attachmentFileName;

    @Column(name = "read_by_agent", nullable = false)
    private boolean readByAgent;

    @Column(name = "read_by_client", nullable = false)
    private boolean readByClient;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        LocalDateTime now = LocalDateTime.now();
        this.createdAt = now;
        this.updatedAt = now;
        if (!this.readByAgent)  this.readByAgent  = false;
        if (!this.readByClient) this.readByClient = false;
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }
}
