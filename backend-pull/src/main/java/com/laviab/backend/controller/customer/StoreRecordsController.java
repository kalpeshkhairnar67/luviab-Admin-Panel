package com.laviab.backend.controller.customer;

import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;
import tools.jackson.databind.json.JsonMapper;
import tools.jackson.databind.node.ArrayNode;
import tools.jackson.databind.node.ObjectNode;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;
import com.laviab.backend.service.customer.WalletService;
import com.laviab.backend.repository.UserRepository;
import com.laviab.backend.entity.User;

import java.math.BigDecimal;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

/**
 * Website orders and registrations, shared between the website and the admin panel.
 *
 * Customer (login required):
 *   POST /api/store/records/{kind}        save my new records (orders / regs); a customer can only cancel an order
 *   GET  /api/store/records/{kind}/mine   my records
 * Admin (ADMIN / SUPER_ADMIN):
 *   GET   /api/admin/store/records/{kind}        all records
 *   PATCH /api/admin/store/records/{kind}/{id}   change status, courier, tracking number, note
 *
 * kind = "orders" (id field "id"), "regs" (id field "no") or "reviews" (id field "key" = "productId:reviewId").
 * Public: GET /api/store/reviews gives the approved reviews of all customers (without e-mail).
 * Stock of products is reduced when a paid order arrives, and given back when it is cancelled.
 */
@RestController
public class StoreRecordsController {

    private static final Map<String, String> ID_FIELD = Map.of("orders", "id", "regs", "no", "reviews", "key");
    private static final Set<String> ORDER_STATUS =
            Set.of("Pending", "Confirmed", "Packed", "Shipped", "Delivered", "Cancelled", "Returned");
    private static final Set<String> REG_STATUS =
            Set.of("Pending", "Confirmed", "Approved", "Rejected", "Registered");
    private static final Set<String> ORDER_ADMIN_FIELDS =
            Set.of("status", "courier", "trackingNo", "adminNote");
    private static final Set<String> REG_ADMIN_FIELDS = Set.of("status", "adminNote");
    private static final Set<String> REVIEW_STATUS = Set.of("Pending", "Approved", "Rejected");
    private static final int MAX_RECORD_CHARS = 200_000;

    private final JdbcTemplate jdbc;
    private final WalletService walletService;
    private final UserRepository userRepository;
    // Uses the Jackson 3 library that Spring Boot 4 already ships (no extra download needed).
    private final ObjectMapper mapper = JsonMapper.builder().build();

    public StoreRecordsController(JdbcTemplate jdbc, WalletService walletService, UserRepository userRepository) {
        this.jdbc = jdbc;
        this.walletService = walletService;
        this.userRepository = userRepository;
    }

    // ---------------------------------------------------------------- customer

    @PostMapping("/api/store/records/{kind}")
    @Transactional
    public ResponseEntity<String> save(@PathVariable String kind,
                                       @RequestBody String json,
                                       Authentication auth) throws Exception {
        String idField = ID_FIELD.get(kind);
        if (idField == null) {
            return ResponseEntity.notFound().build();
        }
        String owner = owner(auth);
        JsonNode root = mapper.readTree(json);
        if (!root.isArray() || root.size() > 200) {
            return ResponseEntity.badRequest().build();
        }

        for (JsonNode n : root) {
            if (!n.isObject()) {
                continue;
            }
            ObjectNode rec = (ObjectNode) n;
            String id = rec.path(idField).asString("").trim();
            if (id.isEmpty() || id.length() > 80 || rec.toString().length() > MAX_RECORD_CHARS) {
                continue;
            }

            List<Map<String, Object>> found = jdbc.queryForList(
                    "SELECT owner_email, content FROM store_records WHERE kind = ? AND rec_id = ? FOR UPDATE",
                    kind, id);

            if (found.isEmpty()) {
                createRecord(kind, id, owner, rec);
            } else {
                Map<String, Object> row = found.get(0);
                if (!owner.equals(String.valueOf(row.get("owner_email")))) {
                    continue; // somebody else's record: ignore
                }
                if ("orders".equals(kind)) {
                    customerChangeOrder(kind, id, rec, String.valueOf(row.get("content")));
                }
            }
        }
        return json(mineJson(kind, owner));
    }

    @GetMapping("/api/store/records/{kind}/mine")
    public ResponseEntity<String> mine(@PathVariable String kind, Authentication auth) {
        if (!ID_FIELD.containsKey(kind)) {
            return ResponseEntity.notFound().build();
        }
        return json(mineJson(kind, owner(auth)));
    }

    // ------------------------------------------------------------------- admin

    @GetMapping("/api/admin/store/records/{kind}")
    public ResponseEntity<String> all(@PathVariable String kind) {
        if (!ID_FIELD.containsKey(kind)) {
            return ResponseEntity.notFound().build();
        }
        List<String> rows = jdbc.queryForList(
                "SELECT content FROM store_records WHERE kind = ? ORDER BY created_at DESC", String.class, kind);
        return json("[" + String.join(",", rows) + "]");
    }

    @PatchMapping("/api/admin/store/records/{kind}/{id}")
    @Transactional
    public ResponseEntity<String> adminPatch(@PathVariable String kind,
                                             @PathVariable String id,
                                             @RequestBody String json) throws Exception {
        if (!ID_FIELD.containsKey(kind)) {
            return ResponseEntity.notFound().build();
        }
        List<String> rows = jdbc.queryForList(
                "SELECT content FROM store_records WHERE kind = ? AND rec_id = ? FOR UPDATE",
                String.class, kind, id);
        if (rows.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        JsonNode patch = mapper.readTree(json);
        if (!patch.isObject()) {
            return ResponseEntity.badRequest().build();
        }

        ObjectNode cur = (ObjectNode) mapper.readTree(rows.get(0));
        boolean orders = "orders".equals(kind);
        boolean reviews = "reviews".equals(kind);
        Set<String> allowed = orders ? ORDER_ADMIN_FIELDS : REG_ADMIN_FIELDS;
        Set<String> statuses = orders ? ORDER_STATUS : (reviews ? REVIEW_STATUS : REG_STATUS);
        String oldStatus = cur.path("status").asString("");

        for (String f : patch.propertyNames()) {
            if (!allowed.contains(f)) {
                continue;
            }
            String v = patch.path(f).asString("");
            if (v.length() > 200) {
                v = v.substring(0, 200);
            }
            if ("status".equals(f) && !statuses.contains(v)) {
                return ResponseEntity.badRequest().build();
            }
            cur.put(f, v);
        }

        String newStatus = cur.path("status").asString("");
        if (orders && !newStatus.equals(oldStatus)) {
            addHistory(cur, newStatus);
            boolean paid = cur.path("paid").asBoolean(false);
            if (paid && "Cancelled".equals(newStatus)) {
                cur.put("cancelledBy", "admin");
                adjustStock(cur.path("items"), +1);
            } else if (paid && "Cancelled".equals(oldStatus)) {
                adjustStock(cur.path("items"), -1);
            }
        }

        jdbc.update("UPDATE store_records SET content = ? WHERE kind = ? AND rec_id = ?",
                cur.toString(), kind, id);
        return json(cur.toString());
    }

    // ------------------------------------------------------------------ public

    /** Approved reviews of all customers (e-mail removed). */
    @GetMapping("/api/store/reviews")
    public ResponseEntity<String> publicReviews() throws Exception {
        List<String> rows = jdbc.queryForList(
                "SELECT content FROM store_records WHERE kind = 'reviews' "
                        + "AND JSON_UNQUOTE(JSON_EXTRACT(content, '$.status')) = 'Approved' "
                        + "ORDER BY created_at DESC LIMIT 500",
                String.class);
        ArrayNode out = mapper.createArrayNode();
        for (String r : rows) {
            ObjectNode o = (ObjectNode) mapper.readTree(r);
            o.remove("email");
            out.add(o);
        }
        return json(out.toString());
    }

    // ----------------------------------------------------------------- helpers

    /** A review is accepted only from a customer who has a Delivered order with that product, once per product. */
    private boolean prepareReview(ObjectNode rec, String owner) throws Exception {
        String key = rec.path("key").asString("");
        int colon = key.indexOf(':');
        if (colon < 1) {
            return false;
        }
        int pid;
        try {
            pid = Integer.parseInt(key.substring(0, colon));
        } catch (NumberFormatException e) {
            return false;
        }
        int rating = rec.path("rating").asInt(0);
        if (rating < 1 || rating > 5) {
            return false;
        }
        Integer already = jdbc.queryForObject(
                "SELECT COUNT(*) FROM store_records WHERE kind = 'reviews' AND owner_email = ? AND rec_id LIKE ?",
                Integer.class, owner, pid + ":%");
        if (already != null && already > 0) {
            return false;
        }
        if (!hasDeliveredOrder(owner, pid)) {
            return false;
        }
        rec.put("pid", pid);
        rec.put("email", owner);
        rec.put("status", "Pending");
        rec.put("verified", true);
        rec.put("name", clip(rec.path("name").asString("Customer"), 80));
        rec.put("title", clip(rec.path("title").asString(""), 80));
        rec.put("text", clip(rec.path("text").asString(""), 500));
        String photo = rec.path("photo").asString("");
        if (!photo.startsWith("data:image/jpeg;base64,") || photo.length() > 150_000) {
            rec.remove("photo");
        }
        return true;
    }

    private boolean hasDeliveredOrder(String owner, int pid) throws Exception {
        List<String> rows = jdbc.queryForList(
                "SELECT content FROM store_records WHERE kind = 'orders' AND owner_email = ?", String.class, owner);
        for (String r : rows) {
            JsonNode o = mapper.readTree(r);
            if (!"Delivered".equals(o.path("status").asString(""))) {
                continue;
            }
            for (JsonNode it : o.path("items")) {
                if (it.path("id").asInt(-1) == pid) {
                    return true;
                }
            }
        }
        return false;
    }

    private void createRecord(String kind, String id, String owner, ObjectNode rec) throws Exception {
        if ("orders".equals(kind)) {
            rec.put("status", "Pending"); // a new order always starts as Pending
            if (!rec.hasNonNull("email")) {
                rec.put("email", owner);
            }
            rec.put("placedAt", System.currentTimeMillis());
            rec.putArray("history").addObject()
                    .put("status", "Pending")
                    .put("at", System.currentTimeMillis());
            if (rec.path("paid").asBoolean(false)) {
                adjustStock(rec.path("items"), -1);
                // Debit wallet if payment method is wallet
                String paymentMethod = rec.path("paymentMethod").asString("");
                if ("wallet".equalsIgnoreCase(paymentMethod)) {
                    double total = rec.path("total").asDouble(0);
                    if (total > 0) {
                        User user = userRepository.findByEmail(owner)
                                .orElseThrow(() -> new IllegalArgumentException("User not found"));
                        walletService.debitWallet(
                                user.getId(),
                                BigDecimal.valueOf(total),
                                id);
                    }
                }
            }
        } else if ("reviews".equals(kind)) {
            if (!prepareReview(rec, owner)) {
                return; // not allowed: no delivered order, bad rating, or already reviewed
            }
        } else if (!rec.hasNonNull("ownerEmail")) {
            rec.put("ownerEmail", owner);
        }
        jdbc.update("INSERT INTO store_records (kind, rec_id, owner_email, content) VALUES (?, ?, ?, ?)",
                kind, id, owner, rec.toString());
    }

    /** The customer can only cancel an order that is not shipped yet. Everything else stays as the server has it. */
    private void customerChangeOrder(String kind, String id, ObjectNode sent, String stored) throws Exception {
        if (!"Cancelled".equals(sent.path("status").asString(""))) {
            return;
        }
        ObjectNode cur = (ObjectNode) mapper.readTree(stored);
        String status = cur.path("status").asString("");
        if (!"Pending".equals(status) && !"Confirmed".equals(status)) {
            return;
        }
        cur.put("status", "Cancelled");
        cur.put("cancelledBy", "customer");
        cur.put("cancelReason", clip(sent.path("cancelReason").asString("")));
        cur.put("cancelFeedback", clip(sent.path("cancelFeedback").asString("")));
        addHistory(cur, "Cancelled");
        if (cur.path("paid").asBoolean(false)) {
            adjustStock(cur.path("items"), +1);
        }
        jdbc.update("UPDATE store_records SET content = ? WHERE kind = ? AND rec_id = ?",
                cur.toString(), kind, id);
    }

    private void addHistory(ObjectNode rec, String status) {
        ArrayNode h = rec.hasNonNull("history") && rec.get("history").isArray()
                ? (ArrayNode) rec.get("history")
                : rec.putArray("history");
        h.addObject().put("status", status).put("at", System.currentTimeMillis());
    }

    /**
     * Changes the stock saved by the admin panel (store_state "products").
     * sign = -1 when an order is placed, +1 when it is cancelled.
     * An item can carry "stock0" (stock the website saw) for a product the admin never edited.
     */
    private void adjustStock(JsonNode items, int sign) throws Exception {
        if (items == null || !items.isArray()) {
            return;
        }
        List<String> rows = jdbc.queryForList(
                "SELECT content FROM store_state WHERE name = ? FOR UPDATE", String.class, "products");
        if (rows.isEmpty()) {
            return;
        }
        JsonNode parsed = mapper.readTree(rows.get(0));
        if (!parsed.isObject()) {
            return;
        }
        ObjectNode store = (ObjectNode) parsed;
        boolean changed = false;

        for (JsonNode it : items) {
            int pid = it.path("id").asInt(-1);
            int q = it.path("q").asInt(0);
            if (pid < 0 || q <= 0) {
                continue;
            }

            ObjectNode target = null;
            JsonNode custom = store.get("custom");
            if (custom != null && custom.isArray()) {
                for (JsonNode c : custom) {
                    if (c.isObject() && c.path("id").asInt(-1) == pid) {
                        target = (ObjectNode) c;
                    }
                }
            }
            if (target == null) {
                JsonNode patch = store.get("patch");
                ObjectNode patchObj = patch != null && patch.isObject() ? (ObjectNode) patch : store.putObject("patch");
                JsonNode p = patchObj.get(String.valueOf(pid));
                if (p != null && p.isObject()) {
                    target = (ObjectNode) p;
                } else if (sign < 0 && it.hasNonNull("stock0")) {
                    target = patchObj.putObject(String.valueOf(pid));
                    target.put("stock", Math.max(0, it.path("stock0").asInt(0)));
                }
            }
            if (target == null) {
                continue;
            }
            if (!target.has("stock") && it.hasNonNull("stock0")) {
                target.put("stock", Math.max(0, it.path("stock0").asInt(0)));
            }
            if (!target.has("stock")) {
                continue;
            }
            int now = target.path("stock").asInt(0);
            target.put("stock", Math.max(0, now + sign * q));
            changed = true;
        }

        if (changed) {
            jdbc.update("UPDATE store_state SET content = ? WHERE name = ?", store.toString(), "products");
        }
    }

    private String mineJson(String kind, String owner) {
        List<String> rows = jdbc.queryForList(
                "SELECT content FROM store_records WHERE kind = ? AND owner_email = ? ORDER BY created_at DESC",
                String.class, kind, owner);
        return "[" + String.join(",", rows) + "]";
    }

    private static String owner(Authentication auth) {
        return auth.getName().trim().toLowerCase(Locale.ROOT);
    }

    private static String clip(String s) {
        return clip(s, 300);
    }

    private static String clip(String s, int max) {
        return s.length() > max ? s.substring(0, max) : s;
    }

    private static ResponseEntity<String> json(String body) {
        return ResponseEntity.ok().contentType(MediaType.APPLICATION_JSON).body(body);
    }
}