import time
import torch
import torch.nn as nn

# Get device for training
def device() -> str:
    if torch.cuda.is_available():
        return "cuda"
    elif torch.backends.mps.is_available():
        return "mps"
    return "cpu"


# Define RNN model
class RestockPredictor(nn.Module):
    def __init__(self, n_features, n_hidden, n_layers, n_output):
        super(RestockPredictor, self).__init__()
        self.rnn = nn.LSTM(input_size=n_features, hidden_size=n_hidden, num_layers=n_layers, batch_first=True)
        self.fc = nn.Linear(n_hidden, n_output)

    def forward(self, x):
        out, _ = self.rnn(x)
        out = self.fc(out[:, -1, :])
        return out


def train_fold(model: nn.Module, data_loader, optimizer, loss_fn, scheduler, current_fold=None, n_epochs=20, training_device=device()):
    model.train()
    for epoch in range(n_epochs):
        i = 0
        start_time = time.time()
        current_loss = 0.0

        for inputs, labels in data_loader:
            inputs, labels = inputs.to(training_device), labels.to(training_device)
            optimizer.zero_grad()
            outputs = model(inputs)
            loss = loss_fn(outputs, labels)

            loss.backward()
            optimizer.step()
            scheduler.step()

            current_loss += loss.item()
            if i % 10 == 9 or i == len(data_loader) - 1:
                end_time = time.time()
                if current_fold is not None:
                    print(f"Fold {current_fold}, Epoch [{epoch + 1}/{n_epochs}], Step [{i + 1}/{len(data_loader)}], Loss: {current_loss / (i + 1):.4f}, Time: {end_time - start_time:.2f}s")
                else:
                    print(f"Epoch [{epoch + 1}/{n_epochs}], Step [{i + 1}/{len(data_loader)}], Loss: {current_loss / (i + 1):.4f}, Time: {end_time - start_time:.2f}s")
                current_loss = 0.0
                start_time = time.time()
            i += 1
