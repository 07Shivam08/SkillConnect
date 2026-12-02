-- =====================================================================
--  SkillConnect - sample data (optional)
--  Run after schema.sql:  psql -U postgres -d skillconnect -f database/seed.sql
--
--  The services seed the same data automatically on first start-up,
--  so this file is only needed if you want to load it by hand.
--
--  Accounts (passwords are stored as BCrypt hashes):
--      admin@skillconnect.com    / Admin@123     (ADMIN)
--      student@skillconnect.com  / Student@123   (STUDENT)
-- =====================================================================

INSERT INTO users (full_name, email, password, role) VALUES
    ('SkillConnect Admin', 'admin@skillconnect.com',
     '$2a$10$wZhF6pi5UQxZrwXLmm2zLeWauA2xF2DBjKeqv8h1/8eqOS5WRHiFq', 'ADMIN'),
    ('Demo Student', 'student@skillconnect.com',
     '$2a$10$PoPybdf8h9uNPLi8EHBbN.P1I0gsWQyjQnJ3rfvXKSpQeQqDWcvgi', 'STUDENT')
ON CONFLICT (email) DO NOTHING;

INSERT INTO courses (title, category, description, duration, trainer, fee, level)
SELECT * FROM (VALUES
    ('Java Programming Masterclass', 'Programming',
     'Learn core Java from the ground up: syntax, object-oriented programming, collections, streams, exceptions and unit testing with JUnit. Ends with a console project you build yourself.',
     '8 weeks', 'Ananya Sharma', 4999.00, 'BEGINNER'),
    ('Spring Boot Microservices', 'Programming',
     'Build production-style REST APIs with Spring Boot, Spring Data JPA and Spring Security, then split them into microservices that talk to each other through an API gateway.',
     '10 weeks', 'Rahul Mehta', 7999.00, 'INTERMEDIATE'),
    ('React for Modern Web Apps', 'Web Development',
     'Components, props, state, hooks, React Router, forms and API integration. You will build and deploy a complete single-page application.',
     '6 weeks', 'Priya Nair', 5499.00, 'BEGINNER'),
    ('Full-Stack Web Development Bootcamp', 'Web Development',
     'HTML, CSS, JavaScript, a React frontend and a Spring Boot backend backed by PostgreSQL. Learn to connect all the layers into one working product.',
     '16 weeks', 'Vikram Rao', 14999.00, 'INTERMEDIATE'),
    ('Data Analysis with Python', 'Data Science',
     'Use Python, pandas and Matplotlib to clean, explore and visualise real data sets, and turn the results into clear reports.',
     '7 weeks', 'Sneha Kulkarni', 5999.00, 'BEGINNER'),
    ('Machine Learning Foundations', 'AI & Machine Learning',
     'Regression, classification, clustering and model evaluation with scikit-learn, including how to choose features and avoid overfitting.',
     '9 weeks', 'Dr. Arjun Iyer', 9999.00, 'INTERMEDIATE'),
    ('Generative AI for Developers', 'AI & Machine Learning',
     'Work with large language model APIs: prompt design, retrieval-augmented generation, tool calling and evaluating AI features responsibly.',
     '5 weeks', 'Meera Joshi', 8499.00, 'ADVANCED'),
    ('AWS Cloud Practitioner Prep', 'Cloud & DevOps',
     'Core AWS services, pricing, security and architecture best practices, with hands-on labs and practice exams for the certification.',
     '4 weeks', 'Karan Malhotra', 3999.00, 'BEGINNER'),
    ('Docker & Kubernetes Essentials', 'Cloud & DevOps',
     'Package applications in containers, write Dockerfiles and Compose files, and deploy and scale services on a Kubernetes cluster.',
     '6 weeks', 'Rohit Bansal', 6999.00, 'INTERMEDIATE'),
    ('Ethical Hacking & Web Security', 'Cybersecurity',
     'Understand the OWASP Top 10, test web applications safely in a lab, and learn how to fix common vulnerabilities.',
     '8 weeks', 'Aditya Verma', 8999.00, 'ADVANCED'),
    ('UI/UX Design Fundamentals', 'Design',
     'User research, wireframes, visual hierarchy, typography and prototyping in Figma. Finish with a portfolio-ready case study.',
     '6 weeks', 'Isha Kapoor', 4499.00, 'BEGINNER'),
    ('Android App Development with Kotlin', 'Mobile Development',
     'Build native Android apps with Kotlin and Jetpack Compose: layouts, navigation, state, local storage and calling REST APIs.',
     '10 weeks', 'Nikhil Desai', 7499.00, 'INTERMEDIATE')
) AS seed(title, category, description, duration, trainer, fee, level)
WHERE NOT EXISTS (SELECT 1 FROM courses);
