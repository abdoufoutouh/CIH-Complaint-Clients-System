package com.cih.reclamation_system.backend.service;

import jakarta.mail.MessagingException;

public interface EmailService_Clientmessage {

    void sendAgentReplyReminderToClient(String toEmail,
                                        Long reclamationId,
                                        String subject,
                                        String previewBody) throws MessagingException;
}


