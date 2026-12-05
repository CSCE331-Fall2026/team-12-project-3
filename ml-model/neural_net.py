import time
import os
import torch
import torch.nn as nn
import torch.optim as optim
import torch.optim.lr_scheduler as lr_scheduler
import torch.onnx as onnx
import pandas as pd
from typing import Callable, Optional
from torch import Tensor
from torch.utils.data import DataLoader, Dataset
from torch.optim import Optimizer
from sklearn.model_selection import TimeSeriesSplit
from sklearn.preprocessing import StandardScaler
from huggingface_hub import login, HfApi

from dataset import WindowedDataset, dataframe_splits


# Get device for training
def device() -> str:
    """Select the fastest available device for training.

    :returns: ``"cuda"`` if a CUDA GPU is available, ``"mps"`` if Apple
        Metal acceleration is available, otherwise ``"cpu"``.
    :rtype: str
    """
    if torch.cuda.is_available():
        return "cuda"
    elif torch.backends.mps.is_available():
        return "mps"
    return "cpu"


# Define RNN model
class RestockPredictor(nn.Module):
    """LSTM regressor predicting next-day ingredient usage.

    :param n_features: Number of input features per day.
    :param n_hidden: Hidden size of the LSTM.
    :param n_layers: Number of stacked LSTM layers.
    :param n_output: Number of output values, normally 1 for a quantity
        prediction.
    """

    def __init__(self, n_features, n_hidden, n_layers, n_output):
        super(RestockPredictor, self).__init__()
        self.rnn = nn.LSTM(input_size=n_features, hidden_size=n_hidden, num_layers=n_layers, batch_first=True)
        self.fc = nn.Linear(n_hidden, n_output)

    def forward(self, x):
        """Predict the usage that follows a batch of input windows.

        :param x: Input tensor of shape ``(batch, lookahead, n_features)``.
        :returns: Predictions of shape ``(batch, n_output)``.
        :rtype: torch.Tensor
        """
        out, _ = self.rnn(x)
        out = self.fc(out[:, -1, :])
        return out


def train_fold(
        model: nn.Module, 
        data_loader: DataLoader, 
        optimizer: Optimizer, 
        loss_fn: Callable[[Tensor, Tensor], Tensor],
        scheduler: lr_scheduler.LRScheduler,
        training_device: str,
        current_fold: Optional[int] = None, 
        n_epochs: int = 20
    ):
    """Train the model for a fixed number of epochs.

    Progress is printed every ten steps, including the running loss and
    elapsed time.

    :param model: Model to train.
    :param data_loader: Batches of ``(inputs, labels)`` pairs.
    :param optimizer: Optimizer updating the model parameters.
    :param loss_fn: Loss function applied to predictions and labels.
    :param scheduler: Learning-rate scheduler stepped after every batch.
    :param training_device: Device string used to move the model and
        tensors.
    :param current_fold: Fold number included in progress output. Omit
        outside cross-validation.
    :param n_epochs: Number of epochs to train.
    """
    model.train()
    for epoch in range(n_epochs):
        i = 0
        start_time = time.time()
        current_loss = 0.0

        for inputs, labels in data_loader:
            inputs, labels = inputs.to(training_device), labels.to(training_device)
            optimizer.zero_grad()
            outputs = model(inputs)
            loss = loss_fn(outputs.squeeze(-1), labels)

            loss.backward()
            optimizer.step()
            scheduler.step()

            current_loss += loss.item()
            if i % 10 == 9 or i == len(data_loader) - 1:
                end_time = time.time()
                if current_fold is not None:
                    print(f"Fold {current_fold}, Epoch [{epoch + 1}/{n_epochs}], Step [{i + 1}/{len(data_loader)}], Loss: {current_loss:.4f}, Time: {end_time - start_time:.2f}s")
                else:
                    print(f"Epoch [{epoch + 1}/{n_epochs}], Step [{i + 1}/{len(data_loader)}], Loss: {current_loss:.4f}, Time: {end_time - start_time:.2f}s")
                current_loss = 0.0
                start_time = time.time()
            i += 1


def evaluate_fold(
        model: nn.Module,
        data_loader: DataLoader,
        training_device: str
        ) -> tuple[float, float]:
    """Evaluate the model on a data loader using mean absolute error.

    :param model: Model to evaluate.
    :param data_loader: Batches of ``(inputs, labels)`` pairs.
    :param training_device: Device string used to move the model and
        tensors.
    :returns: A ``(total_loss, average_loss)`` pair, where the total loss
        is summed over all samples and the average loss is the loss per
        sample.
    :rtype: tuple[float, float]
    """
    total_loss = 0.0
    loss_fn = nn.L1Loss()
    with torch.no_grad():
        model.eval()
        for inputs, labels in data_loader:
            inputs, labels = inputs.to(training_device), labels.to(training_device)
            outputs = model(inputs)
            loss = loss_fn(outputs.squeeze(-1), labels)
            total_loss += loss.item() * labels.size(0)
    average_loss = total_loss / len(data_loader.dataset)
    return total_loss, average_loss


def train_model_cross_validation(
        df: pd.DataFrame,
        hidden_size: int = 64,
        layers: int = 2,
        base_lr: float = 1e-3,
        T_max: int = 20,
        min_lr: float = 1e-5,
        last_epoch: int = -1,
        weight_decay: float = 1e-4,
        ):
    """Score hyperparameters with expanding-window time-series folds.

    The data is split into five chronological folds with a seven-day gap
    between training and test data. Features are scaled per fold, and the
    final total and average losses are printed.

    :param df: Feature dataframe whose target column is
        ``total_quantity``.
    :param hidden_size: Hidden size of the LSTM.
    :param layers: Number of stacked LSTM layers.
    :param base_lr: Initial learning rate for AdamW.
    :param T_max: Number of epochs in one cosine annealing cycle.
    :param min_lr: Minimum learning rate reached by the scheduler.
    :param last_epoch: Index of the last epoch known to the scheduler.
    :param weight_decay: L2 regularization strength for AdamW.
    """
    folds = 5
    batch_size = 32
    total_fold_loss = 0.0
    average_fold_loss = 0.0

    scale_cols = ["total_quantity"]
    loss_fn = nn.MSELoss()
    time_series_split = TimeSeriesSplit(n_splits=folds, gap=7)
    device_name = device()
    
    for fold, (train_i, test_i) in enumerate(time_series_split.split(df)):
        model = RestockPredictor(
            n_features=df.shape[1], 
            n_hidden=hidden_size, 
            n_layers=layers, 
            n_output=1).to(device_name)
        optimizer = optim.AdamW(
            model.parameters(), 
            lr=base_lr, 
            weight_decay=weight_decay
            )
        scheduler = optim.lr_scheduler.CosineAnnealingLR(
            optimizer,
            T_max=T_max,
            eta_min=min_lr,
            last_epoch=last_epoch
            )

        train_df, test_df = df.iloc[train_i], df.iloc[test_i]
        scaler = StandardScaler().fit(train_df[scale_cols])
        train_df[scale_cols] = scaler.transform(train_df[scale_cols])
        test_df[scale_cols] = scaler.transform(test_df[scale_cols])
        train_splits = dataframe_splits(train_df)
        test_splits = dataframe_splits(test_df)

        train_dataset = WindowedDataset(train_df, train_splits)
        test_dataset = WindowedDataset(test_df, test_splits)
        train_loader = DataLoader(
            train_dataset, 
            batch_size=batch_size, 
            shuffle=False
            )
        test_loader = DataLoader(
            test_dataset, 
            batch_size=batch_size, 
            shuffle=False
            )
        
        train_fold(model, train_loader, optimizer, loss_fn, scheduler, device_name, fold)
        total_loss, average_loss = evaluate_fold(model, test_loader, device_name)
        print(f"Fold {fold}, Total Loss: {total_loss:.4f}, Average Loss: {average_loss:.4f}")
        total_fold_loss += total_loss
        average_fold_loss += average_loss

    average_fold_loss /= folds

    print()
    print(f"Total Loss across all folds: {total_fold_loss:.4f}")
    print(f"Average Loss across all folds: {average_fold_loss:.4f}")


def train_model_final(
        model_folder: str,
        df: pd.DataFrame,
        hidden_size: int = 64,
        layers: int = 2,
        base_lr: float = 1e-3,
        T_max: int = 20,
        min_lr: float = 1e-5,
        last_epoch: int = -1,
        weight_decay: float = 1e-4,
        ):
    """Train on the full dataset and export the model as ONNX.

    The trained model is written to
    ``<model_folder>/restock_predictor.onnx``.

    :param model_folder: Directory that receives the exported model.
    :param df: Feature dataframe whose target column is
        ``total_quantity``.
    :param hidden_size: Hidden size of the LSTM.
    :param layers: Number of stacked LSTM layers.
    :param base_lr: Initial learning rate for AdamW.
    :param T_max: Number of epochs in one cosine annealing cycle.
    :param min_lr: Minimum learning rate reached by the scheduler.
    :param last_epoch: Index of the last epoch known to the scheduler.
    :param weight_decay: L2 regularization strength for AdamW.
    """
    scale_cols = ["total_quantity"]
    loss_fn = nn.MSELoss()
    device_name = device()
    model = RestockPredictor(
        n_features=df.shape[1],
        n_hidden=hidden_size,
        n_layers=layers,
        n_output=1).to(device_name)
    optimizer = optim.AdamW(
        model.parameters(),
        lr=base_lr,
        weight_decay=weight_decay
        )
    scheduler = optim.lr_scheduler.CosineAnnealingLR(
        optimizer,
        T_max=T_max,
        eta_min=min_lr,
        last_epoch=last_epoch,
        )
    scaler = StandardScaler().fit(df[scale_cols])
    splits = dataframe_splits(df)
    dataset = WindowedDataset(df, splits)
    train_loader = DataLoader(
        dataset,
        batch_size=32,
        shuffle=False
        )
    train_fold(model, train_loader, optimizer, loss_fn, scheduler, device_name)
    example_inputs = torch.tensor(df.values[:7], dtype=torch.float32).unsqueeze(0)
    example_inputs = example_inputs.to(device_name)
    onnx_model = onnx.export(model, example_inputs, dynamo=True)
    onnx_model.save(os.path.join(model_folder, "restock_predictor.onnx"))


def upload_model(
        username: str,
        access_token: str,
        model_folder: str
        ):
    """Upload a trained model folder to the Hugging Face Hub.

    Creates the model repository if it does not exist, using the name
    ``<username>/csce-331-team-12-project-3-restock-predictor``.

    :param username: Hugging Face account or organization owning the
        repository.
    :param access_token: Hugging Face access token with write access.
    :param model_folder: Local directory whose contents are uploaded.
    """
    login(token=access_token)
    api = HfApi()
    repo_id = f"{username}/csce-331-team-12-project-3-restock-predictor"
    api.create_repo(repo_id=repo_id, repo_type="model", exist_ok=True)
    api.upload_folder(
        folder_path=model_folder,
        repo_id=repo_id,
        repo_type="model",
        )
