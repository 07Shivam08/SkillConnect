package com.skillconnect.course.config;

import com.skillconnect.course.entity.Course;
import com.skillconnect.course.entity.CourseLevel;
import com.skillconnect.course.repository.CourseRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.List;

import static com.skillconnect.course.entity.CourseLevel.ADVANCED;
import static com.skillconnect.course.entity.CourseLevel.BEGINNER;
import static com.skillconnect.course.entity.CourseLevel.INTERMEDIATE;

/**
 * Fills an empty catalogue with sample courses so the app has something to show on first run.
 * Same data as database/seed.sql. Turn off with app.seed.courses=false.
 */
@Component
@ConditionalOnProperty(name = "app.seed.courses", havingValue = "true", matchIfMissing = true)
public class CourseSeeder implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(CourseSeeder.class);

    private final CourseRepository courseRepository;

    public CourseSeeder(CourseRepository courseRepository) {
        this.courseRepository = courseRepository;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (courseRepository.count() > 0) {
            return;
        }
        List<Course> courses = List.of(
                course("Java Programming Masterclass", "Programming",
                        "Learn core Java from the ground up: syntax, object-oriented programming, collections, streams, exceptions and unit testing with JUnit. Ends with a console project you build yourself.",
                        "8 weeks", "Ananya Sharma", "4999.00", BEGINNER),
                course("Spring Boot Microservices", "Programming",
                        "Build production-style REST APIs with Spring Boot, Spring Data JPA and Spring Security, then split them into microservices that talk to each other through an API gateway.",
                        "10 weeks", "Rahul Mehta", "7999.00", INTERMEDIATE),
                course("React for Modern Web Apps", "Web Development",
                        "Components, props, state, hooks, React Router, forms and API integration. You will build and deploy a complete single-page application.",
                        "6 weeks", "Priya Nair", "5499.00", BEGINNER),
                course("Full-Stack Web Development Bootcamp", "Web Development",
                        "HTML, CSS, JavaScript, a React frontend and a Spring Boot backend backed by PostgreSQL. Learn to connect all the layers into one working product.",
                        "16 weeks", "Vikram Rao", "14999.00", INTERMEDIATE),
                course("Data Analysis with Python", "Data Science",
                        "Use Python, pandas and Matplotlib to clean, explore and visualise real data sets, and turn the results into clear reports.",
                        "7 weeks", "Sneha Kulkarni", "5999.00", BEGINNER),
                course("Machine Learning Foundations", "AI & Machine Learning",
                        "Regression, classification, clustering and model evaluation with scikit-learn, including how to choose features and avoid overfitting.",
                        "9 weeks", "Dr. Arjun Iyer", "9999.00", INTERMEDIATE),
                course("Generative AI for Developers", "AI & Machine Learning",
                        "Work with large language model APIs: prompt design, retrieval-augmented generation, tool calling and evaluating AI features responsibly.",
                        "5 weeks", "Meera Joshi", "8499.00", ADVANCED),
                course("AWS Cloud Practitioner Prep", "Cloud & DevOps",
                        "Core AWS services, pricing, security and architecture best practices, with hands-on labs and practice exams for the certification.",
                        "4 weeks", "Karan Malhotra", "3999.00", BEGINNER),
                course("Docker & Kubernetes Essentials", "Cloud & DevOps",
                        "Package applications in containers, write Dockerfiles and Compose files, and deploy and scale services on a Kubernetes cluster.",
                        "6 weeks", "Rohit Bansal", "6999.00", INTERMEDIATE),
                course("Ethical Hacking & Web Security", "Cybersecurity",
                        "Understand the OWASP Top 10, test web applications safely in a lab, and learn how to fix common vulnerabilities.",
                        "8 weeks", "Aditya Verma", "8999.00", ADVANCED),
                course("UI/UX Design Fundamentals", "Design",
                        "User research, wireframes, visual hierarchy, typography and prototyping in Figma. Finish with a portfolio-ready case study.",
                        "6 weeks", "Isha Kapoor", "4499.00", BEGINNER),
                course("Android App Development with Kotlin", "Mobile Development",
                        "Build native Android apps with Kotlin and Jetpack Compose: layouts, navigation, state, local storage and calling REST APIs.",
                        "10 weeks", "Nikhil Desai", "7499.00", INTERMEDIATE));
        courseRepository.saveAll(courses);
        log.info("Seeded {} sample courses", courses.size());
    }

    private static Course course(String title, String category, String description, String duration,
                                 String trainer, String fee, CourseLevel level) {
        Course c = new Course();
        c.setTitle(title);
        c.setCategory(category);
        c.setDescription(description);
        c.setDuration(duration);
        c.setTrainer(trainer);
        c.setFee(new BigDecimal(fee));
        c.setLevel(level);
        return c;
    }
}
