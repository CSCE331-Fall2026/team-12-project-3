package com.csce331.models;

import java.math.BigDecimal;

/**
 * The latest recorded inventory quantity for an item on a date.
 *
 * @param date the date the quantity was recorded
 * @param quantity the recorded quantity
 */
public record InventorySnapshot(String date, BigDecimal quantity) {
}
