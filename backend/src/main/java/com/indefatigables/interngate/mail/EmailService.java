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

    public void sendSupervisorConfirmedToStudent(String to, String firstName, String companyName) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(to);
        message.setSubject("Internship Confirmed — InternGate");
        message.setText("Hi " + firstName + ",\n\n" +
                "Great news! The supervisor at " + companyName +
                " has confirmed your internship acceptance. Your internship is now active.\n\nInternGate");
        mailSender.send(message);
    }

    public void sendSupervisorConfirmedToCoordinator(String to, String studentName, String companyName) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(to);
        message.setSubject("Supervisor Confirmed Internship — InternGate");
        message.setText("Dear Coordinator,\n\n" +
                studentName + "'s internship at " + companyName +
                " has been confirmed by the supervisor. The internship is now active.\n\nInternGate");
        mailSender.send(message);
    }

    public void sendSupervisorRejectedToStudent(String to, String firstName, String companyName, String feedback) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(to);
        message.setSubject("Internship Rejected by Supervisor — InternGate");
        message.setText("Hi " + firstName + ",\n\n" +
                "Unfortunately, the supervisor at " + companyName +
                " has rejected your internship acceptance.\n\n" +
                "Reason: " + feedback + "\n\n" +
                "Please contact the coordinator for next steps.\n\nInternGate");
        mailSender.send(message);
    }

    public void sendSupervisorRejectedToCoordinator(String to, String studentName, String companyName, String feedback) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(to);
        message.setSubject("Supervisor Rejected Internship — InternGate");
        message.setText("Dear Coordinator,\n\n" +
                "The supervisor at " + companyName +
                " has rejected " + studentName + "'s internship acceptance.\n\n" +
                "Reason: " + feedback + "\n\nInternGate");
        mailSender.send(message);
    }
}