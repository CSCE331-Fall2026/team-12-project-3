package com.csce331.common;

import java.sql.Connection;
import java.sql.SQLException;
import java.sql.Statement;

/**
 * Creates and records point-in-time inventory totals.
 */
public final class InventoryHistory {
    private InventoryHistory() {
    }

    /**
     * Creates the history table and records an initial inventory baseline when
     * no history has been recorded yet.
     *
     * @param connection the database connection
     * @throws SQLException if the table or baseline cannot be created
     */
    public static void ensureStorage(Connection connection) throws SQLException {
        String createTable = "CREATE TABLE IF NOT EXISTS inventory_history ("
            + "snapshot_id BIGSERIAL PRIMARY KEY, "
            + "item_name TEXT NOT NULL, "
            + "category TEXT NOT NULL, "
            + "quantity NUMERIC NOT NULL, "
            + "snapshot_date DATE NOT NULL DEFAULT CURRENT_DATE, "
            + "captured_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP"
            + ");";
        String createIndex = "CREATE INDEX IF NOT EXISTS inventory_history_lookup "
            + "ON inventory_history (item_name, category, snapshot_date, captured_at DESC);";
        String initialSnapshot = "INSERT INTO inventory_history (item_name, category, quantity) "
            + "SELECT baseline.item_name, baseline.category, baseline.quantity "
            + "FROM ("
            + "SELECT i.name AS item_name, UPPER(i.inventory_type::text) AS category, "
            + "COALESCE(SUM(inv.quantity), 0) AS quantity "
            + "FROM ingredients i "
            + "LEFT JOIN inventory inv ON inv.ingredient_id = i.id "
            + "GROUP BY i.id, i.name, i.inventory_type "
            + "UNION ALL "
            + "SELECT u.name, 'UTENSILS', u.quantity FROM utensils u"
            + ") baseline "
            + "WHERE NOT EXISTS (SELECT 1 FROM inventory_history);";

        try (Statement statement = connection.createStatement()) {
            statement.execute(createTable);
            statement.execute(createIndex);
            statement.executeUpdate(initialSnapshot);
        }
    }

    /**
     * Records the current total for every inventory item.
     *
     * @param connection the database connection
     * @throws SQLException if the snapshot cannot be recorded
     */
    public static void recordSnapshot(Connection connection) throws SQLException {
        String snapshot = "INSERT INTO inventory_history (item_name, category, quantity) "
            + "SELECT i.name, UPPER(i.inventory_type::text), COALESCE(SUM(inv.quantity), 0) "
            + "FROM ingredients i "
            + "LEFT JOIN inventory inv ON inv.ingredient_id = i.id "
            + "GROUP BY i.id, i.name, i.inventory_type "
            + "UNION ALL "
            + "SELECT u.name, 'UTENSILS', u.quantity FROM utensils u;";

        try (Statement statement = connection.createStatement()) {
            statement.executeUpdate(snapshot);
        }
    }
}
