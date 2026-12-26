# 019 — Replace the demo carrier

**Status** ready

A proposed carrier expects cartons while another expects pieces. A warehouse lead wants to change which orders can use either. Where should each change land?

Open the [carrier boundary sheet](../docs/workshop/019-carrier-boundary.md) at `TODO 019`. The providers and their contracts are fictional. Leave the running simulator, the capacity code and the HTTP endpoint unchanged. You need no credentials, purchases or implementation of [003](003-claim-local-capacity.md).

## Trace one label

Follow the existing [controller](../src/main/java/dev/learning/orders/controller/ShippingLabelController.java), [application service](../src/main/java/dev/learning/orders/shipping/ShippingLabelService.java), [gateway interface](../src/main/java/dev/learning/orders/shipping/CarrierGateway.java) and [demo implementation](../src/main/java/dev/learning/orders/shipping/DemoCarrierGateway.java). The controller accepts an order ID. The service loads an [order view](../src/main/java/dev/learning/orders/model/OrderView.java). The [result](../src/main/java/dev/learning/orders/shipping/ShippingLabelView.java) includes a simulation flag.

A Java interface names operations. A class implementing one can supply the behaviour when Spring constructs the service. A caller can therefore invoke an object at runtime while its source refers only to the interface. Inspect the constructor types and the `implements` declaration.

## Review the design

A reviewer should be able to follow an order from request to reply, replace the provider without duplicating the eligibility rule and explain what happens when a purchase may have succeeded. Show an alternative with fewer moving parts and the condition that justifies any new abstraction.

Read about [component views](../../../software-design/c4-system-views.html#topic-15), [information hiding](../../../software-design/separation-of-concerns-coupling-and-cohesion.md#topic-38), [ports and adapters](../../../software-design/architecture-boundaries.html#topic-41) and [integration contracts](../../../software-design/platform-system-design.html#topic-137).
