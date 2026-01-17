package com.cih.reclamation_system.backend.controllers;

import com.cih.reclamation_system.backend.dto.MessageViewDTO;
import com.cih.reclamation_system.backend.dto.request.SendMessageRequest;
import com.cih.reclamation_system.backend.models.Message;
import com.cih.reclamation_system.backend.models.senderType;
import com.cih.reclamation_system.backend.service.ReclamationService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
public class MessageController {

    private final ReclamationService reclamationService;

    public MessageController(ReclamationService reclamationService) {
        this.reclamationService = reclamationService;
    }

    /**
     * Envoyer un message dans une réclamation (agent OU client).
     * Un seul des headers doit être présent:
     *  - X-Agent-Id  (pour l’agent)
     *  - X-Client-Id (pour le client)
     */
    @PostMapping("/api/reclamations/{reclamationId}/messages")
    public ResponseEntity<MessageViewDTO> sendMessage(
            @PathVariable Long reclamationId,
            @RequestBody SendMessageRequest payload,
            @RequestHeader(name = "X-Agent-Id",  required = false) String agentHeader,
            @RequestHeader(name = "X-Client-Id", required = false) String clientHeader
    ) {
        final boolean hasAgent  = agentHeader  != null && !agentHeader.isBlank();
        final boolean hasClient = clientHeader != null && !clientHeader.isBlank();
        if (hasAgent == hasClient) {
            // soit aucun, soit les deux -> 400
            return ResponseEntity.badRequest().build();
        }

        senderType st;
        Long senderId;
        if (hasAgent) {
            st = senderType.AGENT;
            senderId = Long.valueOf(agentHeader);
        } else {
            st = senderType.CLIENT;
            senderId = Long.valueOf(clientHeader);
        }

        Message msg = reclamationService.sendMessage(
                reclamationId,
                senderId,
                st,
                payload.getSubject(),
                payload.getBody(),
                payload.getAttachmentUrl(),
                payload.getAttachmentFileName()
        );

        MessageViewDTO dto = new MessageViewDTO(
                msg.getId(),
                reclamationId,
                msg.getSenderType(),
                msg.getSenderId(),
                msg.getSubject(),
                msg.getBody(),
                msg.getAttachmentUrl(),
                msg.getAttachmentFileName(),
                msg.isReadByAgent(),
                msg.isReadByClient(),
                msg.getCreatedAt()
        );
        return ResponseEntity.ok(dto);
    }

    /**
     * Lister les messages d’une réclamation (agent OU client).
     * Un seul des headers doit être présent:
     *  - X-Agent-Id
     *  - X-Client-Id
     */
    @GetMapping("/api/reclamations/{reclamationId}/messages")
    public ResponseEntity<List<MessageViewDTO>> pourlistMessages(
            @PathVariable Long reclamationId,
            @RequestHeader(name = "X-Agent-Id",  required = false) String agentHeader,
            @RequestHeader(name = "X-Client-Id", required = false) String clientHeader
    ) {
        final boolean hasAgent  = agentHeader  != null && !agentHeader.isBlank();
        final boolean hasClient = clientHeader != null && !clientHeader.isBlank();
        if (hasAgent == hasClient) {
            return ResponseEntity.badRequest().build();
        }

        senderType requesterType;
        Long requesterId;
        if (hasAgent) {
            requesterType = senderType.AGENT;
            requesterId = Long.valueOf(agentHeader);
        } else {
            requesterType = senderType.CLIENT;
            requesterId = Long.valueOf(clientHeader);
        }

        List<MessageViewDTO> list = reclamationService.listMessages(
                reclamationId, requesterId, requesterType);
        return ResponseEntity.ok(list);
    }
}
