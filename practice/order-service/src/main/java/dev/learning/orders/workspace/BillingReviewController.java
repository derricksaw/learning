package dev.learning.orders.workspace;

import dev.learning.orders.service.OrderProblem;
import dev.learning.orders.workspace.BillingReviewPolicy.Decision;
import dev.learning.orders.workspace.BillingReviewPolicy.Fact;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/workspace/billing-review/{productId}")
class BillingReviewController {
    private final JdbcTemplate jdbc;
    private final BillingReviewPolicy policy = new BillingReviewPolicy();

    BillingReviewController(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    record Review(List<Fact> facts, Decision decision) {}

    @GetMapping("/facts")
    List<Fact> facts(@PathVariable long productId) {
        // One statement keeps membership, invoices and documents on the same snapshot.
        return jdbc.query("""
                SELECT o.id AS order_id, o.created_at, v.id AS invoice_id, d.document_id
                FROM inventory p
                LEFT JOIN LATERAL (
                    SELECT id, created_at
                    FROM purchase_order WHERE product_id = p.product_id
                    ORDER BY created_at DESC, id DESC LIMIT 5
                ) o ON true
                LEFT JOIN order_invoice v ON v.order_id = o.id
                LEFT JOIN invoice_document d ON d.invoice_id = v.id
                WHERE p.product_id = ?
                ORDER BY o.created_at, o.id
                """, rows -> {
            if (!rows.next()) {
                throw OrderProblem.missing("Product");
            }
            List<Fact> batch = new ArrayList<>();
            do {
                UUID orderId = rows.getObject("order_id", UUID.class);
                if (orderId != null) {
                    batch.add(new Fact(orderId, rows.getObject("created_at", OffsetDateTime.class),
                            rows.getObject("invoice_id", UUID.class), rows.getObject("document_id", UUID.class)));
                }
            } while (rows.next());
            return List.copyOf(batch);
        }, productId);
    }

    @GetMapping
    Review review(@PathVariable long productId) {
        var batch = facts(productId);
        try {
            return new Review(batch, policy.decide(batch));
        } catch (BillingReviewPolicy.Unfinished error) {
            throw new OrderProblem(HttpStatus.NOT_IMPLEMENTED, "BILLING_REVIEW_UNFINISHED", error.getMessage());
        }
    }
}
