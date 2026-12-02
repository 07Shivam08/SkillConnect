package com.skillconnect.enrollment;

import com.jayway.jsonpath.JsonPath;
import com.skillconnect.common.exception.ServiceUnavailableException;
import com.skillconnect.common.security.AuthUser;
import com.skillconnect.common.security.JwtService;
import com.skillconnect.enrollment.client.CourseClient;
import com.skillconnect.enrollment.client.CourseSummary;
import com.skillconnect.enrollment.repository.EnrollmentRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.hamcrest.Matchers.hasSize;
import static org.mockito.ArgumentMatchers.anyCollection;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * API tests for the Enrollment Service. The Course Service is replaced with a Mockito mock,
 * so these tests run on their own.
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class EnrollmentControllerIntegrationTest {

    private static final CourseSummary JAVA = new CourseSummary(10L, "Java Masterclass", "Programming",
            "8 weeks", "Ananya Sharma", new BigDecimal("4999.00"), "BEGINNER");

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JwtService jwtService;

    @Autowired
    private EnrollmentRepository enrollmentRepository;

    @MockitoBean
    private CourseClient courseClient;

    private String studentToken;
    private String otherStudentToken;
    private String adminToken;

    @BeforeEach
    void setUp() {
        enrollmentRepository.deleteAll();
        studentToken = bearer(new AuthUser(7L, "asha@example.com", "Asha Verma", "STUDENT"));
        otherStudentToken = bearer(new AuthUser(8L, "ravi@example.com", "Ravi Kumar", "STUDENT"));
        adminToken = bearer(new AuthUser(1L, "admin@skillconnect.com", "Admin", "ADMIN"));

        when(courseClient.findById(10L)).thenReturn(Optional.of(JAVA));
        when(courseClient.findById(99L)).thenReturn(Optional.empty());
        when(courseClient.findByIds(anyCollection())).thenReturn(List.of(JAVA));
    }

    @Test
    @DisplayName("Successful enrollment returns 201 and shows up in My Enrollments with course details")
    void enrollSuccessfully() throws Exception {
        enroll(studentToken, 10L)
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.studentId").value(7))
                .andExpect(jsonPath("$.studentName").value("Asha Verma"))
                .andExpect(jsonPath("$.courseId").value(10))
                .andExpect(jsonPath("$.courseTitle").value("Java Masterclass"))
                .andExpect(jsonPath("$.status").value("ENROLLED"))
                .andExpect(jsonPath("$.enrollmentDate").exists());

        mockMvc.perform(get("/api/enrollments/student/{id}", 7).header("Authorization", studentToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].course.trainer").value("Ananya Sharma"));

        mockMvc.perform(get("/api/enrollments/check").param("courseId", "10").header("Authorization", studentToken))
                .andExpect(jsonPath("$.enrolled").value(true));
    }

    @Test
    @DisplayName("Enrolling twice in the same course returns 409")
    void duplicateEnrollment() throws Exception {
        enroll(studentToken, 10L).andExpect(status().isCreated());
        enroll(studentToken, 10L)
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value("You are already enrolled in this course"));
    }

    @Test
    @DisplayName("Enrolling in a course the Course Service does not know returns 404")
    void courseMustExist() throws Exception {
        enroll(studentToken, 99L)
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Course 99 does not exist"));
    }

    @Test
    @DisplayName("If the Course Service is down, enrolling returns 503 with a friendly message")
    void courseServiceDown() throws Exception {
        when(courseClient.findById(anyLong())).thenThrow(new ServiceUnavailableException("Course Service down"));
        enroll(studentToken, 10L).andExpect(status().isServiceUnavailable());
    }

    @Test
    @DisplayName("Students cannot read other students' enrollments; admins can")
    void privacyRules() throws Exception {
        enroll(studentToken, 10L).andExpect(status().isCreated());

        mockMvc.perform(get("/api/enrollments/student/{id}", 7).header("Authorization", otherStudentToken))
                .andExpect(status().isForbidden());
        mockMvc.perform(get("/api/enrollments/student/{id}", 7).header("Authorization", adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)));
        mockMvc.perform(get("/api/enrollments").header("Authorization", studentToken))
                .andExpect(status().isForbidden());
        mockMvc.perform(get("/api/enrollments").header("Authorization", adminToken))
                .andExpect(status().isOk());
    }

    @Test
    @DisplayName("Requests without a token are rejected with 401; admins cannot enroll")
    void authenticationRules() throws Exception {
        mockMvc.perform(post("/api/enrollments").contentType(MediaType.APPLICATION_JSON).content("{\"courseId\":10}"))
                .andExpect(status().isUnauthorized());
        enroll(adminToken, 10L).andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("A missing course id returns 400")
    void validation() throws Exception {
        mockMvc.perform(post("/api/enrollments")
                        .header("Authorization", studentToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.courseId").value("Course id is required"));
    }

    @Test
    @DisplayName("Cancel, then enroll again re-activates the same enrollment; stats add up")
    void cancelAndReEnroll() throws Exception {
        String body = enroll(studentToken, 10L).andReturn().getResponse().getContentAsString();
        Integer id = JsonPath.read(body, "$.id");

        mockMvc.perform(patch("/api/enrollments/{id}/cancel", id).header("Authorization", otherStudentToken))
                .andExpect(status().isForbidden());
        mockMvc.perform(patch("/api/enrollments/{id}/cancel", id).header("Authorization", studentToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CANCELLED"));

        enroll(studentToken, 10L)
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(id))
                .andExpect(jsonPath("$.status").value("ENROLLED"));

        mockMvc.perform(get("/api/enrollments/stats").header("Authorization", adminToken))
                .andExpect(jsonPath("$.totalEnrollments").value(1))
                .andExpect(jsonPath("$.activeEnrollments").value(1))
                .andExpect(jsonPath("$.studentsEnrolled").value(1));
    }

    private ResultActions enroll(String token, Long courseId) throws Exception {
        return mockMvc.perform(post("/api/enrollments")
                .header("Authorization", token)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"courseId\":" + courseId + "}"));
    }

    private String bearer(AuthUser user) {
        return "Bearer " + jwtService.generateToken(user);
    }
}
