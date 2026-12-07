
package com.laviab.backend.config;

import com.laviab.backend.repository.UserRepository;

import org.springframework.boot.CommandLineRunner;
import org.springframework.jdbc.datasource.DataSourceUtils;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import javax.sql.DataSource;
import java.sql.Connection;
import java.sql.DatabaseMetaData;

@Component
public class PasswordCheckRunner implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final DataSource dataSource;

    public PasswordCheckRunner(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            DataSource dataSource) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.dataSource = dataSource;
    }

    @Override
    public void run(String... args) {

        System.out.println("\n========== DATABASE CHECK ==========");

        Connection connection = null;

        try {
            connection = DataSourceUtils.getConnection(dataSource);

            DatabaseMetaData metaData = connection.getMetaData();

            System.out.println("DATABASE URL: " +
                    metaData.getURL());

            System.out.println("DATABASE NAME: " +
                    connection.getCatalog());

            System.out.println("DATABASE USER: " +
                    metaData.getUserName());

            System.out.println("TOTAL USERS: " +
                    userRepository.count());

            boolean adminExists = userRepository.existsByEmail("admin@laviab.ae");

            System.out.println("ADMIN EXISTS: " + adminExists);

            userRepository.findByEmail("admin@laviab.ae")
                    .ifPresentOrElse(
                            user -> System.out.println(
                                    "ADMIN FOUND: ID=" + user.getId()
                                            + ", ENABLED=" + user.isEnabled()),
                            () -> System.out.println(
                                    "ADMIN USER NOT FOUND"));

        } catch (Exception e) {

            System.out.println("DATABASE CHECK FAILED: " +
                    e.getMessage());

            e.printStackTrace();

        } finally {

            if (connection != null) {
                DataSourceUtils.releaseConnection(connection, dataSource);
            }
        }

        System.out.println("====================================\n");
    }
}
