package dev.learning.orders.workspace;

import dev.learning.orders.invoicing.InvoiceView;
import dev.learning.orders.service.OrderProblem;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;

public final class RefundReviewPolicy {
    public record Event(UUID invoiceId, String refundId, long amountMinor, String outcome) {}
    public record Request(InvoiceView invoice, long requestedMinor, boolean held, List<Event> events) {}
    public enum Action { HOLD, RECONCILE, EXCEEDS_BALANCE, NEEDS_APPROVAL, ELIGIBLE }

    public Action decide(Request request) {
        // TODO 032: Classify one proposed refund using the invoice, provider evidence and approval rules.
        throw new OrderProblem(HttpStatus.NOT_IMPLEMENTED, "REFUND_REVIEW_UNFINISHED",
                "Complete 032 in RefundReviewPolicy.decide.");
    }
}
