import os
import torch
import pandas as pd
import numpy as np
from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.engine import URL
from sklearn.preprocessing import FunctionTransformer
from torch.utils.data import Dataset


# Helper function for converting dates
# Source: https://developer.nvidia.com/blog/three-approaches-to-encoding-time-information-as-features-for-ml-models/
def date_sin(period: int) -> FunctionTransformer:
    return FunctionTransformer(lambda x: np.sin(2 * np.pi * x / period))


def date_cos(period: int) -> FunctionTransformer:
    return FunctionTransformer(lambda x: np.cos(2 * np.pi * x / period))


def dataframe_splits(df: pd.DataFrame, prefix: str = "ingredient") -> list[int]:
    np_arr = df.filter(like=prefix).to_numpy(dtype=np.float32)
    changed = np.any(np_arr[1:] != np_arr[:-1], axis=1)
    return (np.flatnonzero(changed) + 1).tolist()


# Define custom dataset class
class WindowedDataset(Dataset):
    def __init__(self, df: pd.DataFrame, splits: list[int], lookahead: int = 7):
        self.X = torch.tensor(
            df.to_numpy(dtype=np.float32), 
            dtype=torch.float32
            )
        self.Y = torch.tensor(
            df['total_quantity'].to_numpty(dtype=np.float32), 
            dtype=torch.float32
            )
        self.splits = splits if splits else [len(df)]
        self.split_index = 0
        self.lookahead = lookahead

    def __len__(self):
        return len(self.X) - self.lookahead

    def __getitem__(self, i):
        # If the lookahead crosses a split boundary, return only up to the 
        # split boundary
        if i + self.lookahead >= self.splits[self.split_index]:
            diff = self.splits[self.split_index] - i
            self.split_index += 1
            return self.X[i:i + diff], self.Y[i + diff]
        return self.X[i:i + self.lookahead], self.Y[i + self.lookahead]


def prepare_dataframe() -> pd.DataFrame:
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
    except Exception as e:
        print(f"Database connection failed: {e}")
        exit(1)
    
    # Query ingredient usage data from the database
    query = """
    SELECT 
        i.name, 
        EXTRACT(MONTH FROM o.order_date) AS order_month, 
        EXTRACT(DOY FROM o.order_date) AS order_day,
        SUM(mi.quantity * om.quantity) AS total_quantity
    FROM orders AS o
    JOIN order_menu AS om
    ON o.id = om.order_id
    JOIN menu_items AS m
    ON om.menu_item_id = m.id
    JOIN menu_ingredients AS mi
    ON m.id = mi.menu_item_id
    JOIN ingredients AS i
    ON mi.ingredient_id = i.id
    GROUP BY i.name, o.order_date
    ORDER BY i.name, o.order_date;
    """
    order_data = pd.read_sql(query, connection)
    print("Data fetched successfully from the database.")
    
    # Identify ingredient delimiters
    is_split = order_data["name"].ne(order_data["name"].shift())
    split_indices = order_data.index[is_split].tolist()

    # Engineer Relevant Features
    order_data["order_month_sin"] = date_sin(12).fit_transform(order_data[["order_month"]])
    order_data["order_month_cos"] = date_cos(12).fit_transform(order_data[["order_month"]])
    order_data["order_day_sin"] = date_sin(365).fit_transform(order_data[["order_day"]])
    order_data["order_day_cos"] = date_cos(365).fit_transform(order_data[["order_day"]])
    
    # Drop irrelevant columns
    order_data.drop(columns=["order_month", "order_day"], inplace=True)
    print("Feature engineering completed successfully.") 
    return pd.get_dummies(
        order_data, 
        columns=["name"], 
        prefix="ingredient", 
        dtype=np.float32
        )
