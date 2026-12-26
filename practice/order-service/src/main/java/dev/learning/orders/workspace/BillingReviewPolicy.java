package dev.learning.orders.workspace;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

public final class BillingReviewPolicy {
    public record Fact(UUID orderId, OffsetDateTime createdAt, UUID invoiceId, UUID documentId) {}

    public enum Action { NO_ORDERS, CREATE_INVOICE, RENDER_DOCUMENT, READY }

    public record Decision(Action action, UUID orderId) {}

    public Decision decide(List<Fact> facts) {
        // TODO(015): Decide whether finance can file this batch or which order needs attention first.
        throw new Unfinished();
    }

    static final class Unfinished extends RuntimeException {
        Unfinished() {
            super("Complete TODO(015) in BillingReviewPolicy.decide to enable the finance decision.");
        }
    }
}
