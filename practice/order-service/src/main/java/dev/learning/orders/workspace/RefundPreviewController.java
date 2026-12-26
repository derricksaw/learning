package dev.learning.orders.workspace;

import dev.learning.orders.invoicing.InvoiceService;
import dev.learning.orders.invoicing.InvoiceView;
import dev.learning.orders.service.OrderProblem;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Read-only support rehearsal. The provider events are invented, even for a real invoice. */
@RestController
@RequestMapping("/workspace/refund-preview")
public class RefundPreviewController {
    private final InvoiceService invoices;
    private final RefundReviewPolicy policy = new RefundReviewPolicy();

    public RefundPreviewController(InvoiceService invoices) {
        this.invoices = invoices;
    }

    @GetMapping("/{orderId}/facts")
    public RefundReviewPolicy.Request facts(@PathVariable UUID orderId) {
        return example(invoices.find(orderId));
    }

    @GetMapping("/{orderId}")
    public RefundReviewPolicy.Action decide(@PathVariable UUID orderId) {
        return policy.decide(facts(orderId));
    }

    @GetMapping("/sample/{scenario}/facts")
    public RefundReviewPolicy.Request sample(@PathVariable String scenario) {
        var invoice = new InvoiceView(new UUID(0, 17), new UUID(0, 29), 3000, "MYR");
        var original = example(invoice);
        var events = original.events();
        return switch (scenario) {
            case "repeat" -> original;
            case "waiting" -> new RefundReviewPolicy.Request(invoice, 1700, false,
                    List.of(events.getFirst(), new RefundReviewPolicy.Event(invoice.id(), "B", 500, "UNKNOWN")));
            case "conflict" -> new RefundReviewPolicy.Request(invoice, 500, false,
                    List.of(events.getFirst(), new RefundReviewPolicy.Event(invoice.id(), "A", 900, "SETTLED")));
            case "held" -> new RefundReviewPolicy.Request(invoice, 500, true, events);
            default -> throw new OrderProblem(HttpStatus.NOT_FOUND, "UNKNOWN_SCENARIO", "Unknown refund sample");
        };
    }

    @GetMapping("/sample/{scenario}")
    public RefundReviewPolicy.Action decideSample(@PathVariable String scenario) {
        return policy.decide(sample(scenario));
    }

    private RefundReviewPolicy.Request example(InvoiceView invoice) {
        var settled = new RefundReviewPolicy.Event(invoice.id(), "A", 700, "SETTLED");
        var other = new RefundReviewPolicy.Event(new UUID(0, 99), "A", 10000, "SETTLED");
        return new RefundReviewPolicy.Request(invoice, 1700, false, List.of(settled, other, settled));
    }
}
