import os
import time
import torch
import torch.nn as nn
import pandas as pd
from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.engine import URL
from sklearn.model_selection import KFold

# Globals
device = "cpu"
if torch.cuda.is_available():
    device = "cuda"
elif torch.backends.mps.is_available():
    device = "mps"
print(f"Using device: {device}")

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


# Define custom dataset class
class WindowedDataset(torch.utils.data.Dataset):
    pass


# Train model function
def train_model(model: nn.Module, data_loader, optimizer, loss_fn, scheduler, current_fold=None, n_epochs=20, device=device):
    model.train()
    for epoch in range(n_epochs):
        i = 0
        start_time = time.time()
        current_loss = 0.0

        for inputs, labels in data_loader:
            inputs, labels = inputs.to(device), labels.to(device)
            optimizer.zero_grad()
            outputs = model(inputs)
            loss = loss_fn(outputs, labels)
            loss.backward()
            optimizer.step()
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
    print("Training complete")


# Create db engine
load_dotenv()
url = URL.create(
    "postgresql+psycopg",
    username=os.getenv("DATABASE_USER"),
    password=os.getenv("DATABASE_PASSWORD"),
    host=os.getenv("DATABASE_HOST"),
    port=5432,
    database=os.getenv("DATABASE_NAME")
)
engine = create_engine(url)

try:
    connection = engine.connect()
    print("Database connection successful")
except Exception as e:
    print(f"Database connection failed: {e}")
    exit(1)

# Query ingredient usage data from the database
query = """
SELECT i.name, o.order_date, SUM(mi.quantity * om.quantity) AS total_quantity
FROM orders AS o
JOIN order_menu AS om
ON o.id = om.order_id
JOIN menu_items AS m
ON om.menu_item_id = m.id
JOIN menu_ingredients AS mi
ON m.id = mi.menu_item_id
JOIN ingredients AS i
ON mi.ingredient_id = i.id
GROUP BY i.name, o.order_date;
"""
order_data = pd.read_sql(query, connection)
encoded_data = pd.get_dummies(order_data, columns=["name"])

# Set up training loop using k-fold cross-validation
# TODO: Do after processing data
folds = 5
batch_size = 32

k_fold = KFold(n_splits=folds, shuffle=True, random_state=42)
