package com.csce331.common;

import java.nio.FloatBuffer;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

import ai.onnxruntime.OnnxTensor;
import ai.onnxruntime.OrtEnvironment;
import ai.onnxruntime.OrtException;
import ai.onnxruntime.OrtSession;
import ai.onnxruntime.TensorInfo;

/**
 * Runs the trained restock predictor, an ONNX LSTM that forecasts how much of
 * an ingredient will be used on each of the next few days.
 *
 * <p>The model takes a window of seven consecutive days. Each day is described
 * by the quantity used that day, the sine and cosine of the month and of the
 * day of the year, and a one-hot indicator of the ingredient, in that order.
 * The indicator columns follow the alphabetical order of the ingredient names
 * the model was trained on. Forecasts are fed back into the window one day at
 * a time to produce a multi-day projection.
 *
 * @author Kedar Panchal
 */
public class RestockPredictor implements AutoCloseable {
    /** Number of days of input the model reads at once. */
    private static final int WINDOW_DAYS = 7;

    /** Number of features per day that are not ingredient indicators. */
    private static final int SHARED_FEATURES = 5;

    /** Number of days of usage this class forecasts per call. */
    private static final int FORECAST_DAYS = 7;

    private final OrtEnvironment environment;
    private final OrtSession session;
    private final String inputName;
    private final String outputName;
    private final int featureCount;

    /**
     * Loads the exported model from disk.
     *
     * @param modelPath path to the ONNX model file
     * @throws IllegalStateException if the model cannot be loaded
     */
    public RestockPredictor(String modelPath) {
        try {
            this.environment = OrtEnvironment.getEnvironment();
            this.session = this.environment.createSession(
                    modelPath, new OrtSession.SessionOptions());
            this.inputName = this.session.getInputNames().iterator().next();
            this.outputName = this.session.getOutputNames().iterator().next();

            TensorInfo inputInfo = (TensorInfo) this.session.getInputInfo()
                    .get(this.inputName).getInfo();
            long[] shape = inputInfo.getShape();
            this.featureCount = (int) shape[shape.length - 1];
        } catch (OrtException e) {
            throw new IllegalStateException(
                    "Could not load restock predictor from " + modelPath, e);
        }
    }

    /**
     * Forecasts the next seven days of usage for one ingredient.
     *
     * @param ingredient the ingredient being forecast
     * @param ingredientNames every ingredient the model was trained on, in the
     *        order of its indicator columns
     * @param recentUsage the quantity used on each of the seven days ending on
     *        the last day of the window, oldest first
     * @param windowStart the date of the first day of {@code recentUsage}
     * @return the forecast quantity for each of the seven following days,
     *         oldest first
     * @throws IllegalStateException if the model cannot be run
     */
    public double[] forecast(String ingredient, List<String> ingredientNames,
            float[] recentUsage, LocalDate windowStart) {
        int width = this.featureCount > 0
                ? this.featureCount
                : ingredientNames.size() + SHARED_FEATURES;
        int ingredientIndex = ingredientNames.indexOf(ingredient);

        float[][] window = new float[WINDOW_DAYS][width];
        LocalDate day = windowStart;
        for (int i = 0; i < WINDOW_DAYS; i++) {
            fillRow(window[i], recentUsage[i], day, ingredientIndex, width);
            day = day.plusDays(1);
        }

        double[] forecast = new double[FORECAST_DAYS];
        for (int step = 0; step < FORECAST_DAYS; step++) {
            forecast[step] = Math.max(this.run(window), 0.0);
            for (int row = 1; row < WINDOW_DAYS; row++) {
                window[row - 1] = window[row];
            }
            window[WINDOW_DAYS - 1] = new float[width];
            fillRow(window[WINDOW_DAYS - 1], (float) forecast[step], day,
                    ingredientIndex, width);
            day = day.plusDays(1);
        }

        return forecast;
    }

    /**
     * Runs the model on one window of daily features.
     *
     * @param window the daily features, oldest day first
     * @return the predicted usage of the day after the window
     * @throws IllegalStateException if the model cannot be run
     */
    private float run(float[][] window) {
        int width = window[0].length;
        float[] flat = new float[WINDOW_DAYS * width];
        for (int day = 0; day < WINDOW_DAYS; day++) {
            System.arraycopy(window[day], 0, flat, day * width, width);
        }

        try (OnnxTensor input = OnnxTensor.createTensor(this.environment,
                FloatBuffer.wrap(flat), new long[] {1, WINDOW_DAYS, width});
                OrtSession.Result result = this.session.run(
                        Map.of(this.inputName, input))) {
            float[][] output = (float[][]) result.get(this.outputName)
                    .orElseThrow().getValue();
            return output[0][0];
        } catch (OrtException e) {
            throw new IllegalStateException("Restock prediction failed", e);
        }
    }

    /**
     * Writes one day of model features into a row of the input window.
     *
     * @param row the row to fill
     * @param usage the quantity used on that day
     * @param day the date of that day
     * @param ingredientIndex the ingredient's indicator column, or -1 if the
     *        model has no column for it
     * @param width the number of features per day
     */
    private static void fillRow(float[] row, float usage, LocalDate day,
            int ingredientIndex, int width) {
        row[0] = usage;
        row[1] = (float) Math.sin(2 * Math.PI * day.getMonthValue() / 12);
        row[2] = (float) Math.cos(2 * Math.PI * day.getMonthValue() / 12);
        row[3] = (float) Math.sin(2 * Math.PI * day.getDayOfYear() / 365);
        row[4] = (float) Math.cos(2 * Math.PI * day.getDayOfYear() / 365);
        if (ingredientIndex >= 0 && SHARED_FEATURES + ingredientIndex < width) {
            row[SHARED_FEATURES + ingredientIndex] = 1f;
        }
    }

    /**
     * Releases the loaded model session.
     */
    @Override
    public void close() {
        try {
            this.session.close();
        } catch (OrtException e) {
            ExceptionLogger.logException(e);
        }
    }
}
