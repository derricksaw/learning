-- Optional development fixture for 015. Conflicting IDs abort the whole insert.
-- Like the reporting fixtures, these synthetic records do not consume real stock.
BEGIN;
INSERT INTO inventory (product_id, available, product_name, category) VALUES
    (15015, 12, 'Sketch pad · Finance practice', 'Stationery'),
    (15016, 12, 'Brush set · Empty batch', 'Stationery');

-- Six orders. The first falls outside the window, and the next two share a timestamp.
INSERT INTO purchase_order (id, product_id, quantity, status, created_at)
SELECT (lpad(n::text, 8, '0') || '-1015-4000-8000-000000000015')::uuid,
       15015, 1, 'PLACED', CURRENT_TIMESTAMP - (7 - CASE WHEN n = 3 THEN 2 ELSE n END) * interval '1 minute'
FROM generate_series(1, 6) AS s(n);

INSERT INTO order_invoice (id, order_id, total_minor, currency)
SELECT ('a' || lpad(n::text, 7, '0') || '-1015-4000-8000-000000000015')::uuid,
       (lpad(n::text, 8, '0') || '-1015-4000-8000-000000000015')::uuid, 1000, 'MYR'
FROM (VALUES (2), (3), (5), (6)) AS s(n);

INSERT INTO invoice_document (invoice_id, document_id, content)
SELECT ('a' || lpad(n::text, 7, '0') || '-1015-4000-8000-000000000015')::uuid,
       ('d' || lpad(n::text, 7, '0') || '-1015-4000-8000-000000000015')::uuid,
       'Exercise 015 sample document for order ' || n
FROM (VALUES (2), (5), (6)) AS s(n);
COMMIT;
