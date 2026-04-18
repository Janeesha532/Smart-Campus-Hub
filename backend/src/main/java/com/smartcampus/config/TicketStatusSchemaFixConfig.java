package com.smartcampus.config;

import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.jdbc.core.JdbcTemplate;

import javax.sql.DataSource;
import java.sql.Connection;
import java.sql.DatabaseMetaData;
import java.sql.ResultSet;
import java.sql.SQLException;

@Slf4j
@Configuration
public class TicketStatusSchemaFixConfig {

    private static final String TARGET_COLUMN_TYPE = "VARCHAR(50) NOT NULL DEFAULT 'OPEN'";

    @Bean
    ApplicationRunner ticketStatusSchemaFixRunner(DataSource dataSource, JdbcTemplate jdbcTemplate) {
        return args -> {
            try (Connection connection = dataSource.getConnection()) {
                if (!isMySql(connection) || !tableExists(connection, "tickets")) {
                    return;
                }

                if (!needsStatusColumnFix(connection)) {
                    return;
                }

                jdbcTemplate.execute("""
                        ALTER TABLE tickets
                        MODIFY COLUMN status VARCHAR(50) NOT NULL DEFAULT 'OPEN'
                        """);
                log.info("Updated tickets.status column to {}", TARGET_COLUMN_TYPE);
            } catch (SQLException exception) {
                log.warn("Failed to verify tickets.status schema: {}", exception.getMessage());
            }
        };
    }

    private boolean isMySql(Connection connection) throws SQLException {
        String productName = connection.getMetaData().getDatabaseProductName();
        return productName != null && productName.toLowerCase().contains("mysql");
    }

    private boolean tableExists(Connection connection, String tableName) throws SQLException {
        DatabaseMetaData metaData = connection.getMetaData();
        try (ResultSet tables = metaData.getTables(connection.getCatalog(), null, tableName, new String[]{"TABLE"})) {
            return tables.next();
        }
    }

    private boolean needsStatusColumnFix(Connection connection) throws SQLException {
        DatabaseMetaData metaData = connection.getMetaData();
        try (ResultSet columns = metaData.getColumns(connection.getCatalog(), null, "tickets", "status")) {
            if (!columns.next()) {
                return false;
            }

            String typeName = columns.getString("TYPE_NAME");
            int size = columns.getInt("COLUMN_SIZE");

            if (typeName == null) {
                return true;
            }

            String normalizedType = typeName.toUpperCase();
            return normalizedType.contains("ENUM") || size < 30;
        }
    }
}
