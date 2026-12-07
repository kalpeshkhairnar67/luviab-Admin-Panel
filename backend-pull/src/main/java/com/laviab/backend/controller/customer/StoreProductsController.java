package com.laviab.backend.controller.customer;

import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * Product changes made in the admin panel.
 * GET is public (the website reads it). PUT is under /api/admin, so only an admin can save.
 * The JSON is stored as it arrives; this class does not look inside it.
 */
@RestController
public class StoreProductsController {

    private static final String NAME = "products";

    private final JdbcTemplate jdbc;

    public StoreProductsController(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @GetMapping("/api/store/products")
    public ResponseEntity<String> get() {
        List<String> rows = jdbc.queryForList("SELECT content FROM store_state WHERE name = ?", String.class, NAME);
        String json = rows.isEmpty() ? "{}" : rows.get(0);
        return ResponseEntity.ok().contentType(MediaType.APPLICATION_JSON).body(json);
    }

    @PutMapping("/api/admin/store/products")
    public ResponseEntity<Void> save(@RequestBody String json) {
        if (json == null || json.isBlank()) {
            return ResponseEntity.badRequest().build();
        }
        jdbc.update("INSERT INTO store_state (name, content) VALUES (?, ?) "
                + "ON DUPLICATE KEY UPDATE content = VALUES(content)", NAME, json);
        return ResponseEntity.noContent().build();
    }
}