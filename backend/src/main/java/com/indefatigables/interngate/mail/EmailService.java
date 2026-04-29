package com.indefatigables.interngate.mail;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${interngate.app.url:http://localhost:3000}")
    private String appUrl;

    public void sendSupervisorToken(String to, String token, String otp) {
        String verifyUrl = appUrl + "/supervisor/verify?token=" + token;
        String body = """
                <p>An internship application has been submitted and requires your review and confirmation.</p>
                <p>Please click the button below to access the application. You will be prompted to enter
                the 6-digit verification code shown beneath the button.</p>
                <div style="text-align:center;margin:32px 0;">
                  <a href="%s" style="background:#5b52d6;color:#ffffff;text-decoration:none;padding:14px 32px;border-radius:8px;font-weight:600;font-size:15px;display:inline-block;">
                    Review Application
                  </a>
                </div>
                <div style="background:#f5f5fb;border:1px solid #e0dff5;border-radius:8px;padding:20px;text-align:center;margin:24px 0;">
                  <p style="margin:0 0 6px;font-size:12px;color:#888;text-transform:uppercase;letter-spacing:0.08em;font-weight:600;">
                    Your Verification Code
                  </p>
                  <p style="margin:0;font-size:32px;font-weight:700;letter-spacing:0.25em;color:#3b3b8f;">%s</p>
                </div>
                <p style="color:#888;font-size:13px;">
                  This link expires in 24 hours. If you did not expect this email, please ignore it.
                </p>
                """.formatted(verifyUrl, otp);
        send(to, "Internship Acceptance Required — InternGate", "Dear Supervisor,", body);
    }

    public void sendRegistrationSubmittedToStudent(String to, String firstName, String companyName) {
        String body = """
                <p>Your internship application for <strong>%s</strong> has been submitted successfully.</p>
                <p>The coordinator will review your application and you will be notified once a decision is made.</p>
                """.formatted(companyName);
        send(to, "Application Submitted — InternGate", "Hi " + firstName + ",", body);
    }

    public void sendRegistrationSubmittedToCoordinator(String to, String studentName, String companyName, String internshipType) {
        String body = """
                <p>A new internship application has been submitted by <strong>%s</strong>.</p>
                <p><strong>Company:</strong> %s<br/><strong>Course:</strong> %s</p>
                <p>Please review the application in InternGate.</p>
                """.formatted(studentName, companyName, internshipType);
        send(to, "New Internship Application Submitted — InternGate", "Dear Coordinator,", body);
    }

    public void sendCoordinatorApprovedToStudent(String to, String firstName, String companyName, boolean awaitingAdvisor) {
        String followUp = awaitingAdvisor
                ? "Your application has now moved to <strong>Academic Advisor Review</strong>."
                : "Your supervisor will receive a verification link and one-time code shortly.";
        String body = """
                <p>Your internship application for <strong>%s</strong> has been <strong>approved</strong> by the coordinator.</p>
                <p>%s</p>
                """.formatted(companyName, followUp);
        send(to, "Application Approved — InternGate", "Hi " + firstName + ",", body);
    }

    public void sendCoordinatorRejectedToStudent(String to, String firstName, String companyName, String feedback) {
        String body = """
                <p>Your internship application for <strong>%s</strong> has been <strong>rejected</strong> by the coordinator.</p>
                <div style="background:#fff5f5;border-left:4px solid #e05252;border-radius:4px;padding:14px 18px;margin:20px 0;">
                  <p style="margin:0 0 4px;font-size:12px;font-weight:600;color:#888;text-transform:uppercase;letter-spacing:0.06em;">Coordinator Feedback</p>
                  <p style="margin:0;color:#3b2a2a;">%s</p>
                </div>
                """.formatted(companyName, feedback);
        send(to, "Application Rejected — InternGate", "Hi " + firstName + ",", body);
    }

    public void sendCoordinatorRevisionToStudent(String to, String firstName, String companyName, String feedback) {
        String body = """
                <p>Your internship application for <strong>%s</strong> requires <strong>revision</strong>.</p>
                <div style="background:#fffbf0;border-left:4px solid #f0a500;border-radius:4px;padding:14px 18px;margin:20px 0;">
                  <p style="margin:0 0 4px;font-size:12px;font-weight:600;color:#888;text-transform:uppercase;letter-spacing:0.06em;">Coordinator Feedback</p>
                  <p style="margin:0;color:#3b2a00;">%s</p>
                </div>
                <p>Please update and resubmit your application in InternGate.</p>
                """.formatted(companyName, feedback);
        send(to, "Application Revision Requested — InternGate", "Hi " + firstName + ",", body);
    }

    public void sendSupervisorConfirmedToStudent(String to, String firstName, String companyName) {
        String body = """
                <p>Great news — the supervisor at <strong>%s</strong> has confirmed your internship acceptance.</p>
                <p>Your internship is now <strong>active</strong>. You can log in to InternGate to track your progress
                and upload your report when the time comes.</p>
                """.formatted(companyName);
        send(to, "Internship Confirmed — InternGate", "Hi " + firstName + ",", body);
    }

    public void sendSupervisorConfirmedToCoordinator(String to, String studentName, String companyName) {
        String body = """
                <p><strong>%s</strong>'s internship at <strong>%s</strong> has been confirmed by the supervisor.</p>
                <p>The internship status has been updated to <strong>Active</strong>.</p>
                """.formatted(studentName, companyName);
        send(to, "Supervisor Confirmed Internship — InternGate", "Dear Coordinator,", body);
    }

    public void sendSupervisorRejectedToStudent(String to, String firstName, String companyName, String feedback) {
        String body = """
                <p>Unfortunately, the supervisor at <strong>%s</strong> has rejected your internship acceptance.</p>
                <div style="background:#fff5f5;border-left:4px solid #e05252;border-radius:4px;padding:14px 18px;margin:20px 0;">
                  <p style="margin:0 0 4px;font-size:12px;font-weight:600;color:#888;text-transform:uppercase;letter-spacing:0.06em;">Reason</p>
                  <p style="margin:0;color:#3b2a2a;">%s</p>
                </div>
                <p>Please contact the coordinator for guidance on next steps.</p>
                """.formatted(companyName, feedback);
        send(to, "Internship Rejected by Supervisor — InternGate", "Hi " + firstName + ",", body);
    }

    public void sendSupervisorRejectedToCoordinator(String to, String studentName, String companyName, String feedback) {
        String body = """
                <p>The supervisor at <strong>%s</strong> has rejected <strong>%s</strong>'s internship acceptance.</p>
                <div style="background:#fff5f5;border-left:4px solid #e05252;border-radius:4px;padding:14px 18px;margin:20px 0;">
                  <p style="margin:0 0 4px;font-size:12px;font-weight:600;color:#888;text-transform:uppercase;letter-spacing:0.06em;">Reason provided</p>
                  <p style="margin:0;color:#3b2a2a;">%s</p>
                </div>
                """.formatted(companyName, studentName, feedback);
        send(to, "Supervisor Rejected Internship — InternGate", "Dear Coordinator,", body);
    }

    public void sendPasswordResetLink(String to, String resetToken) {
      String resetUrl = "http://localhost:3000/auth/reset-password?token=" + resetToken;
      String body = """
            <p>A password reset was requested for your InternGate account.</p>
            <p>Please click the button below to choose a new password. This link expires in 1 hour.</p>
            <div style="text-align:center;margin:32px 0;">
              <a href="%s" style="background:#5b52d6;color:#ffffff;text-decoration:none;padding:14px 32px;border-radius:8px;font-weight:600;font-size:15px;display:inline-block;">
                Reset Password
              </a>
            </div>
            <p style="color:#888;font-size:13px;">
              If you did not request a password reset, you can safely ignore this email.
            </p>
            """.formatted(resetUrl);

      send(to, "Password Reset Request — InternGate", "Hello,", body);
    }
    private void send(String to, String subject, String greeting, String bodyHtml) {
        try {
            MimeMessage mime = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(mime, false, "UTF-8");
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(buildHtml(greeting, bodyHtml), true);
            mailSender.send(mime);
        } catch (MessagingException e) {
            throw new RuntimeException("Failed to send email", e);
        }
    }

    private String buildHtml(String greeting, String bodyHtml) {
        return """
                <!DOCTYPE html>
                <html lang="en">
                <head>
                  <meta charset="UTF-8" />
                  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
                  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
                </head>
                <body style="margin:0;padding:0;background:#f0f0f7;font-family:'Inter',system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;">
                  <table width="100%%" cellpadding="0" cellspacing="0" style="padding:40px 16px;">
                    <tr>
                      <td align="center">
                        <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%%;">

                          <!-- Header -->
                          <tr>
                            <td style="background:#5b52d6;border-radius:12px 12px 0 0;padding:24px 32px;">
                              <span style="font-size:20px;font-weight:700;color:#ffffff;letter-spacing:-0.02em;">InternGate</span>
                              <span style="font-size:13px;color:rgba(255,255,255,0.65);margin-left:10px;">Hacettepe University · CS Department</span>
                            </td>
                          </tr>

                          <!-- Body -->
                          <tr>
                            <td style="background:#ffffff;padding:36px 32px;color:#1a1a2e;font-size:15px;line-height:1.7;">
                              <p style="margin:0 0 20px;font-weight:600;font-size:16px;">%s</p>
                              %s
                            </td>
                          </tr>

                          <!-- Footer -->
                          <tr>
                            <td style="background:#f7f7fc;border-top:1px solid #e8e8f0;border-radius:0 0 12px 12px;padding:20px 32px;text-align:center;">
                              <p style="margin:0;font-size:12px;color:#999;">
                                This is an automated message from InternGate. Please do not reply to this email.
                              </p>
                            </td>
                          </tr>

                        </table>
                      </td>
                    </tr>
                  </table>
                </body>
                </html>
                """.formatted(greeting, bodyHtml);
    }

    public void sendSupervisorEvaluationRequest(String to, String token, String otp, String studentName) {
        String evaluationUrl = appUrl + "/supervisor/evaluate?token=" + token;
        String body = """
        <p>The student <strong>%s</strong> has submitted their internship report.</p>
        <p>As their supervisor, you are required to evaluate their performance and the report content.</p>
        <div style="text-align:center;margin:32px 0;">
          <a href="%s" style="background:#2ecc71;color:#ffffff;text-decoration:none;padding:14px 32px;border-radius:8px;font-weight:600;">
            Start Evaluation
          </a>
        </div>
        <p>Your 6-digit verification code: <strong>%s</strong></p>
        """.formatted(studentName, evaluationUrl, otp);

        // Call your existing sendHtmlEmail logic here
        send(to, "Action Required: Internship Evaluation for " + studentName, "Dear Supervisor,", body);
    }

    public void sendEvaluationSubmittedToStudent(String to, String firstName) {
        String body = """
            <p>Your supervisor has successfully submitted your internship evaluation.</p>
            <p>Your internship status is now <strong>Evaluation Submitted</strong>. It will be reviewed by the coordinator for finalization.</p>
            """;
        send(to, "Evaluation Submitted — InternGate", "Hi " + firstName + ",", body);
    }

    public void sendEvaluationSubmittedToCoordinator(String to, String studentName) {
        String body = """
            <p>A new supervisor evaluation has been submitted for <strong>%s</strong>.</p>
            <p>The internship is now ready for your final review and finalization.</p>
            """.formatted(studentName);
        send(to, "New Evaluation Submitted — InternGate", "Dear Coordinator,", body);
    }

    public void sendReportSubmittedToStudent(String to, String firstName, String companyName) {
        String body = """
                <p>Your internship report for <strong>%s</strong> has been submitted successfully.</p>
                <p>Your supervisor will now be asked to complete the evaluation.</p>
                """.formatted(companyName);
        send(to, "Internship Report Submitted — InternGate", "Hi " + firstName + ",", body);
    }

    public void sendReportSubmittedToSupervisor(String to, String studentName, String companyName) {
        String body = """
                <p><strong>%s</strong> has submitted their internship report for <strong>%s</strong>.</p>
                <p>Please complete the evaluation process when you receive the verification link and one-time code.</p>
                """.formatted(studentName, companyName);
        send(to, "Student Internship Report Submitted — InternGate", "Dear Supervisor,", body);
    }

    public void sendReportSubmittedToCoordinator(String to, String studentName, String companyName) {
        String body = """
                <p><strong>%s</strong> has submitted an internship report for <strong>%s</strong>.</p>
                <p>The report and evaluation will be available for final review after supervisor submission.</p>
                """.formatted(studentName, companyName);
        send(to, "New Internship Report Submitted — InternGate", "Dear Coordinator,", body);
    }

    public void sendAdvisorCommitmentReview(String to, String studentName, Boolean isMultidisciplinary, Long registrationId) {
        String docType = Boolean.TRUE.equals(isMultidisciplinary)
                ? "Multidisciplinary Internship Commitment Document"
                : "Justified Petition";
        String body = """
                <p><strong>%s</strong> has submitted an internship application that requires your review.</p>
                <p>The student has uploaded a <strong>%s</strong> for your approval.</p>
                <p>Please log in to InternGate to review the document and approve or reject the application.</p>
                """.formatted(studentName, docType);
        send(to, "Commitment Document Review Required — InternGate", "Dear Academic Advisor,", body);
    }

    public void sendAdvisorRejectedToStudent(String to, String firstName, String feedback) {
        String body = """
                <p>Your academic advisor has reviewed your multidisciplinary internship commitment document
                and has <strong>rejected</strong> your application.</p>
                <div style="background:#fff5f5;border-left:4px solid #e05252;border-radius:4px;padding:14px 18px;margin:20px 0;">
                  <p style="margin:0 0 4px;font-size:12px;font-weight:600;color:#888;text-transform:uppercase;letter-spacing:0.06em;">Reason</p>
                  <p style="margin:0;color:#3b2a2a;">%s</p>
                </div>
                <p>Please contact your advisor for further guidance.</p>
                """.formatted(feedback);
        send(to, "Internship Rejected by Advisor — InternGate", "Hi " + firstName + ",", body);
    }

    public void sendAdvisorRevisionToStudent(String to, String firstName, String feedback) {
        String body = """
                <p>Your academic advisor has reviewed your multidisciplinary internship commitment document
                and has requested a <strong>revision</strong>.</p>
                <div style="background:#fffbf0;border-left:4px solid #f0a500;border-radius:4px;padding:14px 18px;margin:20px 0;">
                  <p style="margin:0 0 4px;font-size:12px;font-weight:600;color:#888;text-transform:uppercase;letter-spacing:0.06em;">Advisor Feedback</p>
                  <p style="margin:0;color:#3b2a00;">%s</p>
                </div>
                <p>Please upload a revised document via InternGate to continue.</p>
                """.formatted(feedback);
        send(to, "Commitment Document Revision Required — InternGate", "Hi " + firstName + ",", body);
    }

    public void sendAdvisorApprovedToStudent(String to, String firstName, String companyName) {
        String body = """
                <p>Your academic advisor has <strong>approved</strong> your commitment document for <strong>%s</strong>.</p>
                <p>The supervisor confirmation step has now been initiated.</p>
                """.formatted(companyName);
        send(to, "Advisor Approved Commitment — InternGate", "Hi " + firstName + ",", body);
    }

    public void sendDocumentResubmittedToAdvisor(String to, String studentName) {
        String body = """
                <p><strong>%s</strong> has re-uploaded their commitment document following your revision request.</p>
                <p>Please log in to InternGate to review the updated document.</p>
                """.formatted(studentName);
        send(to, "Revised Document Submitted — InternGate", "Dear Academic Advisor,", body);
    }

    public void sendFinalizationSuccessToStudent(String to, String firstName, String companyName) {
        String body = """
                <p>Your internship at <strong>%s</strong> has been reviewed and
                <strong>finalized as successful</strong>!</p>
                <div style="background:#f0faf0;border-left:4px solid #2ecc71;border-radius:4px;padding:14px 18px;margin:20px 0;">
                  <p style="margin:0;color:#1a5c1a;font-weight:600;">✓ Internship Complete</p>
                </div>
                <p>Congratulations! You can view the final status in your InternGate dashboard.</p>
                """.formatted(companyName);
        send(to, "Internship Finalized — Successful ✓ — InternGate", "Hi " + firstName + ",", body);
    }

    public void sendAdminCreatedAccount(String to, String firstName, String tempPassword) {
        String body = """
                <p>An administrator has created an account for you in the InternGate system.</p>
                <p><strong>Your login credentials:</strong></p>
                <ul>
                  <li>Email: %s</li>
                  <li>Temporary Password: <code style="background:#f3f4f6;padding:2px 6px;border-radius:3px;">%s</code></li>
                </ul>
                <p>For security reasons, you will be required to change your password on first login.</p>
                <p><a href="%s/sign-in" style="color:#5b52d6;font-weight:bold;">Login to InternGate</a></p>
                """.formatted(to, tempPassword, appUrl);
        send(to, "Welcome to InternGate — Your Account Has Been Created", "Hi " + firstName + ",", body);
    }

    public void sendFinalizationUnsuccessfulToStudent(String to, String firstName, String companyName, String feedback) {
        String body = """
                <p>Your internship at <strong>%s</strong> has been reviewed and marked as
                <strong>unsuccessful</strong>.</p>
                <div style="background:#fff5f5;border-left:4px solid #e05252;border-radius:4px;padding:14px 18px;margin:20px 0;">
                  <p style="margin:0 0 4px;font-size:12px;font-weight:600;color:#888;text-transform:uppercase;letter-spacing:0.06em;">Coordinator Feedback</p>
                  <p style="margin:0;color:#3b2a2a;">%s</p>
                </div>
                <p>Please contact the coordinator for further guidance.</p>
                """.formatted(companyName, feedback);
        send(to, "Internship Finalized — Unsuccessful — InternGate", "Hi " + firstName + ",", body);
    }
}

