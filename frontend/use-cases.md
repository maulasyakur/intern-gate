# Use Cases

Created by: Ufuk Tanrıverdi
Created time: March 15, 2026 4:51 PM

<aside>
☢️

These use cases will be the core of our project and every document we will fill out later.

</aside>

---

For the test cases pick your module names based on these for consistency:

- Authentication Module — UC01, UC13, UC14, UC15
- Student Module — UC02, UC05, UC09
- Coordinator Module — UC03, UC07, UC10
- Supervisor Module — UC04, UC06
- Administration Module — UC11
- General Module — UC08, UC12, UC16

You can change them from here if needed but I wrote them down to here so that we have consistency across test cases.

## Use Case List

**UC01 — User Login and Authentication**
Actors: Student, Internship Coordinator, Admin, Academic Advisor
All users log into the system. Students authenticate via cs.hacettepe.edu.tr credentials. Coordinators, admins, and academic advisors log in via system-assigned credentials managed by the administrator. The system validates credentials, identifies the user's role, and redirects to the corresponding role-specific dashboard. The system displays a warning on incorrect credentials.

When a user wishes to end their session, they can log out from any page in the system. The system terminates the active session, clears session data, and redirects to the login page. Company supervisors operating via token-based access are automatically logged out when their token expires.

---

**UC02 — Submit Internship Application**
Actor: Student
Student fills out the pre-internship application form with company details, proposed internship dates, supervisor's official company email address, and submits the Declaration and Commitment document. Declaration and Commitment document can be optional, because it is for the insurance and that is handled by the secretariat not by any of the current actors in this project.
For 3rd year students, the Multidisciplinary Commitment Document is also submitted here. The system automatically validates: no first-year student, minimum 20 working days duration, no duplicate organization, BBM325/425 semester gap rule, and public holidays excluded from the date range. If any rule is violated the system rejects the submission with a specific error message.

---

**UC03 — Coordinator Reviews and Approves Application**
Actor: Internship Coordinator
Coordinator reviews the submitted application, verifies company legitimacy, and confirms rule compliance. Coordinator can approve or reject the application with written feedback. On approval, the system automatically generates a unique tokenized link and sends it along with a one-time verification code to the supervisor's official company email address.

---

**UC04 — Supervisor Confirms Internship Acceptance**
Actor: Company Supervisor
Supervisor receives a tokenized link via their official company email. Upon opening the link, they are prompted to enter the one-time verification code sent to the same address. After verification, the supervisor reviews the student's internship application details and either confirms or rejects acceptance. A rejected acceptance sends the application back with a notification to the student and coordinator. A confirmed acceptance completes the pre-internship phase and the internship status moves to active.

If the token+OTP mechanism is not implemented, the supervisor will instead access the system via a standard registered account. In that case, this UC's main path begins with the supervisor logging in directly rather than following a tokenized link.

---

**UC05 — Submit Internship Report**
Actor: Student
After completing the internship, the student uploads their Internship Report as a PDF document through the system. The report is written in English and is personal — the system prevents the same report from being submitted on behalf of more than one student. The system checks that submission falls within the deadline (no later than 1 month after the start of the following course period). Late submissions are rejected automatically.

---

**UC06 — Supervisor Submits Evaluation Documents**
Actor: Company Supervisor
After the student submits their internship report, the supervisor receives a new tokenized link and one-time verification code via email. After verification, the supervisor fills out the Internship Result Document and the Internship Report Evaluation Document digitally through the system. The supervisor applies a digital signature.
If the supervisor does not submit these documents, the student's report is considered not delivered.
The form can ask the supervisor to declare their engineering background to check the engineering requirement.(Computer or Electrical/Electronic Engineering).

---

**UC07 — Coordinator Reviews and Finalizes Internship**
Actor: Internship Coordinator
Coordinator reviews all submitted documents — the internship report and both supervisor evaluation documents — and validates that they are complete, correctly formatted, and submitted on time. The coordinator marks the internship as successful or unsuccessful within 3 days of the submission deadline. The student is notified of the final decision. If documents are incomplete or missing the coordinator can request revision.

---

**UC08 — Academic Advisor Approves Multidisciplinary Commitment**
Priority: Medium
Actor: Academic Advisor
Applies to 3rd year internships only. The academic advisor receives a notification when a student submits a Multidisciplinary Internship Commitment Document as part of their application. The advisor reviews and approves or rejects the document. If the student cannot carry out multidisciplinary work, the advisor instead reviews and approves the student's justified petition. Both the advisor and coordinator must approve before the pre-internship phase can proceed.

---

**UC09 — Track Internship Status and History**
Actor: Student
Student views the current status of their active internship application at any point in the workflow: Pending, Approved, Rejected, Revision Required, Active, Completed, Successful, Unsuccessful. Student can also view the full history of past internships including which were under BBM325 or BBM425, dates, companies, and final outcomes. The system highlights any compliance issues such as missing semester gap between internships.

---

**UC10 — Monitor and Manage Internship Operations**
Actor: Internship Coordinator
Coordinator accesses a central dashboard showing all active internships across the department. From the dashboard the coordinator can: configure submission deadlines, upload eligible student lists exported from BİLSİS as Excel or CSV files (containing student number, name, surname, and advisor) for BBM325 and BBM425 separately, which the system uses to activate internship eligibility for registered students, monitor document submission compliance per student, track statistics such as approval rates and company distribution, define academic semester date ranges to enforce that internships occur outside active course periods, and send direct feedback messages to students.

---

**UC11 — Manage System and Users**
Actor: Administrator
Admin manages all system users including students, academic advisors, coordinators, and supervisors — creating, editing, deactivating accounts as needed. Admin configures rule engine parameters such as minimum duration thresholds, gap rules, and deadline policies. Admin activates and deactivates academic periods. Admin reviews system audit logs and oversees security. Admin also manages FAQ content and the announcement board.

---

**UC12 — Access FAQ and Announcements**
Priority: Low
Actors: Student, Company Supervisor, Internship Coordinator, Academic Advisor, Administrator
All authenticated users can access a FAQ section containing static pre-written questions and answers about internship procedures. Company supervisors can also view the FAQ to understand their responsibilities within the system. An announcement board displays time-stamped posts about deadlines, rule changes, and department updates. Coordinators and admins can create, edit, and delete announcements. Admins can manage FAQ entries.

---

**UC13 — Reset Password**
Actors: Internship Coordinator, Admin, Academic Advisor, Student
A user who has forgotten their password navigates to the login page and selects the forgot password option. The user enters their registered email address. The system sends a password reset link to that address. The user clicks the link, is directed to a reset page, and sets a new password. The reset link expires after a set period for security.

---

**UC14 — View and Edit Profile**
Actors: Student, Internship Coordinator, Admin, Academic Advisor
Authenticated users can view their own profile information including name, contact details, and role-specific data. Users can update editable fields such as contact email or phone number. Students can view their academic year and internship eligibility status. The system ensures users can only view and edit their own profile.

---

**UC15 — Receive System Notifications**
Actors: Student, Internship Coordinator, Academic Advisor
The system automatically sends notifications to relevant users when key events occur. Students receive notifications for: application status changes, missing documents, approaching deadlines, and final internship outcome. Coordinators receive notifications for: new applications pending review, submitted reports awaiting finalization. Academic advisors receive notifications when a multidisciplinary commitment document requires their approval. Notifications appear in-system and optionally via email.

---

**UC16 — Complete Internship Feedback Survey**
Priority: Low
Actors: Student, Company Supervisor
After an internship is finalized, the system prompts both the student and the company supervisor to complete a feedback survey about the internship experience. The survey is optional but encouraged. Student feedback covers the quality of the internship and the workflow process. Supervisor feedback covers the student's performance and the usability of the system. Survey responses are collected and accessible to coordinators and admins for reporting purposes.