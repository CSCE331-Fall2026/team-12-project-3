ml-model documentation
======================

Documentation for the recurrent neural network that predicts next-day
ingredient usage for the restock forecasting feature.

The model is trained on historical sales data, exported to ONNX, and served
by the backend through ``RestockPredictor``.

.. toctree::
   :maxdepth: 2
   :caption: Contents

   api

Modules
-------

* :mod:`dataset` -- loads sales data and builds windowed training tensors.
* :mod:`neural_net` -- defines the LSTM model, training loops, evaluation,
  export, and Hugging Face upload.
* :mod:`main` -- command line entry point for tuning and final training.
