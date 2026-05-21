package com.indefatigables.interngate.user;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class UserService {

    private final UserRepository userRepository;

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public UserProfileResponseDTO getCurrentUserProfile(String email) {
        User user = findUserByEmail(email);
        return toProfileResponse(user);
    }

    @Transactional
    public UserProfileResponseDTO updateCurrentUserProfile(String email, UpdateUserProfileRequestDTO request) {
        User user = findUserByEmail(email);

        user.setFirstName(request.firstName());
        user.setLastName(request.lastName());
        User savedUser = userRepository.save(user);

        return toProfileResponse(savedUser);
    }

    private User findUserByEmail(String email) {
        return userRepository.findByEmail(email)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
    }

    private UserProfileResponseDTO toProfileResponse(User user) {
        Integer academicYear = null;
        Boolean isEligible = null;
        String studentNumber = null;

        if (user instanceof Student student) {
            academicYear = student.getAcademicYear();
            isEligible = student.isEligible();
            studentNumber = student.getStudentNumber();
        }

        return new UserProfileResponseDTO(
            user.getId(),
            user.getFirstName(),
            user.getLastName(),
            user.getFirstName() + " " + user.getLastName(),
            user.getEmail(),
            user.getPhoneNumber(),
            user.getRole(),
            academicYear,
            isEligible,
            user.getCreatedAt(),
            studentNumber
        );
    }
}
