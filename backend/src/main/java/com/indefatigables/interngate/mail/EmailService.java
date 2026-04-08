package com.indefatigables.interngate.mail;

import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;

    public void sendSupervisorToken(String to, String token, String otp) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(to);
        message.setSubject("Internship Approval Required - InternGate");
        message.setText("Dear Supervisor,\n\n" +
                "An internship application requires your review.\n\n" +
                "Access Link: http://localhost:3000/supervisor/verify?token=" + token + "\n" +
                "6-Digit Verification Code: " + otp + "\n\n" +
                "This link and code are required for you to log in and evaluate the student.");

        mailSender.send(message);
    }
}