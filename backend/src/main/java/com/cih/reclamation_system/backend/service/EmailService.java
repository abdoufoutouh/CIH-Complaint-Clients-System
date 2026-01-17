package com.cih.reclamation_system.backend.service;

import jakarta.mail.internet.MimeMessage;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

@Service
public class EmailService {
    @Autowired
    private JavaMailSender mailSender;

    @Value("${mail.from:noreply@example.com}")
    private String from;
    @Value("${mail.from.name:}")
    private String fromName;
    @Value("${mail.logo.url:}")
    private String logoUrl;

    public void sendPasswordEmail(String to, String agentName, String plainPassword) throws Exception {
        MimeMessage message = mailSender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(message, false, "UTF-8");
        if (fromName != null && !fromName.isBlank()) {
            helper.setFrom(from, fromName);
        } else {
            helper.setFrom(from);
        }
        helper.setTo(to);
        helper.setSubject("Votre compte agent CIH");
        String body = "Bonjour " + agentName + ", votre compte a été créé. Voici votre mot de passe temporaire : "
                + plainPassword + ". Veuillez le changer lors de votre première connexion.";
        helper.setText(body, false);
        mailSender.send(message);
    }

    public void sendSimpleEmail(String to, String subject, String body) throws Exception {
        MimeMessage message = mailSender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(message, false, "UTF-8");
        if (fromName != null && !fromName.isBlank()) {
            helper.setFrom(from, fromName);
        } else {
            helper.setFrom(from);
        }
        helper.setTo(to);
        helper.setSubject(subject);
        helper.setText(body, false);
        mailSender.send(message);
    }

    public void sendAgentWelcomeEmail(String to, String agentName, String agentEmail, String plainPassword) throws Exception {
        MimeMessage message = mailSender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
        if (fromName != null && !fromName.isBlank()) {
            helper.setFrom(from, fromName);
        } else {
            helper.setFrom(from);
        }
        helper.setTo(to);
        // Per your request, include email and password in the subject
        helper.setSubject("Vos accès CIH – " + agentEmail + " / " + plainPassword);

        String html = "" +
            "<table role='presentation' width='100%' cellpadding='0' cellspacing='0' style='background:#f6f7fb;padding:24px;font-family:Inter,Segoe UI,Arial,sans-serif;color:#111827;'>" +
            "  <tr><td align='center'>" +
            "    <table role='presentation' width='600' cellpadding='0' cellspacing='0' style='background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.06)'>" +
            "      <tr>" +
            "        <td style='background:linear-gradient(90deg,#004990,#0066CC);padding:16px 24px;color:#ffffff;font-weight:600;font-size:18px'>" +
            (logoUrl != null && !logoUrl.isBlank() ? ("<img src='" + escape(logoUrl) + "' alt='CIH' style='height:28px;vertical-align:middle;margin-right:10px'/>") : "") +
            "CIH Reclamation System</td>" +
            "      </tr>" +
            "      <tr>" +
            "        <td style='padding:24px'>" +
            "          <p style='margin:0 0 12px 0;font-size:16px'>Bonjour <strong>" + escape(agentName) + "</strong>,</p>" +
            "          <p style='margin:0 0 16px 0;font-size:14px;line-height:1.6'>Votre compte agent a été créé avec succès. Voici vos identifiants de connexion temporaires. Pour des raisons de sécurité, veuillez changer le mot de passe lors de votre première connexion.</p>" +
            "          <table role='presentation' cellpadding='0' cellspacing='0' style='width:100%;margin:12px 0 16px 0'>" +
            "            <tr>" +
            "              <td style='background:#f3f4f6;border:1px solid #e5e7eb;border-radius:8px;padding:12px'>" +
            "                <div style='font-size:14px'><strong>Email:</strong> " + escape(agentEmail) + "</div>" +
            "                <div style='font-size:14px;margin-top:6px'><strong>Mot de passe temporaire:</strong> " + escape(plainPassword) + "</div>" +
            "              </td>" +
            "            </tr>" +
            "          </table>" +
            "          <p style='margin:16px 0 0 0;font-size:12px;color:#6b7280'>Si vous n'êtes pas à l'origine de cette action, contactez l'administrateur.</p>" +
            "        </td>" +
            "      </tr>" +
            "      <tr>" +
            "        <td style='background:#f9fafb;padding:14px 24px;font-size:12px;color:#6b7280'>© " + java.time.Year.now() + " CIH. Tous droits réservés.</td>" +
            "      </tr>" +
            "    </table>" +
            "  </td></tr>" +
            "</table>";

        helper.setText(html, true);
        mailSender.send(message);
    }

    
    public void sendClientResponseEmail(String clientEmail, String clientName) throws Exception {
        MimeMessage message = mailSender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
        if (fromName != null && !fromName.isBlank()) {
            helper.setFrom(from, fromName);
        } else {
            helper.setFrom(from);
        }
        helper.setTo(clientEmail);
      
        helper.setSubject   (" Vous avez un nouveau message");

        String html = "" +
            "<table role='presentation' width='100%' cellpadding='0' cellspacing='0' style='background:#f6f7fb;padding:24px;font-family:Inter,Segoe UI,Arial,sans-serif;color:#111827;'>" +
            "  <tr><td align='center'>" +
            "    <table role='presentation' width='600' cellpadding='0' cellspacing='0' style='background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.06)'>" +
            "      <tr>" +
            "        <td style='background:linear-gradient(90deg,#004990,#0066CC);padding:16px 24px;color:#ffffff;font-weight:600;font-size:18px'>" +
            (logoUrl != null && !logoUrl.isBlank() ? ("<img src='" + escape(logoUrl) + "' alt='CIH' style='height:28px;vertical-align:middle;margin-right:10px'/>") : "") +
            "CIH Reclamation System</td>" +
            "      </tr>" +
            "      <tr>" +
            "        <td style='padding:24px'>" +
            "          <p style='margin:0 0 12px 0;font-size:16px'>Bonjour <strong>" + escape(clientName) + "</strong>,</p>" +
            "          <p style='margin:0 0 16px 0;font-size:14px;line-height:1.6'>Vous avez  un nouveau message concernant votre reclamation veuilez consulter la boite mail du platforme</p>" +
            "          <table role='presentation' cellpadding='0' cellspacing='0' style='width:100%;margin:12px 0 16px 0'>" +
            "            <tr>" +
            "              <td style='background:#f3f4f6;border:1px solid #e5e7eb;border-radius:8px;padding:12px'>" +
            "              </td>" +
            "            </tr>" +
            "          </table>" +
            "          <p style='margin:16px 0 0 0;font-size:12px;color:#6b7280'>Si vous n'êtes pas à l'origine de cette action, contactez l'administrateur.</p>" +
            "        </td>" +
            "      </tr>" +
            "      <tr>" +
            "        <td style='background:#f9fafb;padding:14px 24px;font-size:12px;color:#6b7280'>© " + java.time.Year.now() + " CIH. Tous droits réservés.</td>" +
            "      </tr>" +
            "    </table>" +
            "  </td></tr>" +
            "</table>";

        helper.setText(html, true);
        mailSender.send(message);
    }

    private static String escape(String s) {
        if (s == null) return "";
        return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;");
    }

    public void sendAgentReplyReminderToClient(String to, Long id, String subjectTrim, String descriptionTrim) {
    }

    public void sendClientResponseEmail(String to,Long reclamationId,String subject,String description){
    }

}
