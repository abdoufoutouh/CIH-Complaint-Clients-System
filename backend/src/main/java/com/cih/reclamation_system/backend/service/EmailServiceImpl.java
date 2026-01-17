package com.cih.reclamation_system.backend.service;
import jakarta.mail.MessagingException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailServiceImpl implements EmailService_Clientmessage {

    private final JavaMailSender mailSender;

    @Value("${app.mail.from:no-reply@cihbank.local}")
    private String fromAddress;

    @Value("${app.frontend.base-url:http://localhost:5173}")
    private String frontendBaseUrl;

    public EmailServiceImpl(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    @Override
    public void sendAgentReplyReminderToClient(String toEmail,
                                               Long reclamationId,
                                               String subject,
                                               String previewBody) throws MessagingException {

        String safeSubject = subject == null || subject.isBlank() ? "Nouvelle réponse à votre réclamation" : subject;
        String trimmedBody = previewBody == null ? "" : previewBody;
        if (trimmedBody.length() > 180) {
            trimmedBody = trimmedBody.substring(0, 177) + "...";
        }

        String link = frontendBaseUrl + "/client/reclamations/" + reclamationId;
        String text = "Bonjour,\n\n" +
                "Vous avez reçu une réponse de notre agent concernant votre réclamation #" + reclamationId + ".\n" +
                "Sujet: " + safeSubject + "\n\n" +
                (trimmedBody.isBlank() ? "" : (trimmedBody + "\n\n")) +
                "Consultez la réponse et continuez l'échange depuis votre espace client: " + link + "\n\n" +
                "Cordialement,\nCIH Bank";

        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(fromAddress);
        message.setTo(toEmail);
        message.setSubject("[CIH Bank] " + safeSubject);
        message.setText(text);
        try {
            mailSender.send(message);
        } catch (RuntimeException ex) {
            // rethrow as MessagingException to bubble up
            throw new MessagingException("Mail send failed: " + ex.getMessage(), ex);
        }
    }
}


