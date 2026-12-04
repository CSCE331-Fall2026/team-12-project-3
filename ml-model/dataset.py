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


# Helper functions for filling missing data
def assign_month(days: np.array) -> int:
    conditions = [
        (days >= 1) & (days <= 31),
        (days >= 32) & (days <= 59),
        (days >= 60) & (days <= 90),
        (days >= 91) & (days <= 120),
        (days >= 121) & (days <= 151),
        (days >= 152) & (days <= 181),
        (days >= 182) & (days <= 212),
        (days >= 213) & (days <= 243),
        (days >= 244) & (days <= 273),
        (days >= 274) & (days <= 304),
        (days >= 305) & (days <= 334),
        (days >= 335) & (days <= 365)
    ]
    return np.select(conditions, range(1, 13), default=0)


def fill_frame(df: pd.DataFrame, lookahead: int = 7) -> pd.DataFrame:
    # TODO: Make range be a multiple of the number of years of data
    num_years = int(df["absolute_day"].max().item()) // 365 + 1
    ingredient_name = df['name'].iloc[0]
    day_range = range(1, num_years * 365 + 1)
    missing_days = np.setdiff1d(day_range, df["absolute_day"])
    day_of_year = (missing_days - 1) % 365 + 1
    new_rows = pd.DataFrame({
        "name": ingredient_name,
        "order_day": day_of_year,
        "order_month": assign_month(day_of_year),
        "absolute_day": missing_days,
        "total_quantity": 0.0
        })
    return pd.concat([df, new_rows], ignore_index=True).sort_values(by="absolute_day").reset_index(drop=True)


# Define custom dataset class
class WindowedDataset(Dataset):
    def __init__(self, df: pd.DataFrame, splits: list[int], lookahead: int = 7):
        self.X = torch.tensor(
            df.to_numpy(dtype=np.float32), 
            dtype=torch.float32
            )
        self.Y = torch.tensor(
            df['total_quantity'].to_numpy(dtype=np.float32), 
            dtype=torch.float32
            )
        self.splits = splits if splits else [len(df)]
        self.split_index = 0
        self.lookahead = lookahead

    def __len__(self):
        return len(self.X) - self.lookahead

    def __getitem__(self, i):
        # If the lookahead crosses a split boundary, return only up to the 
        # split boundary. 
        if (
            self.split_index < len(self.splits) 
            and i + self.lookahead >= self.splits[self.split_index]
        ):
            # Pad the output with the first week of the current split to 
            # maintain the lookahead length.
            week_start = self.splits[self.split_index] - self.lookahead
            week_end = self.splits[self.split_index]
            first_week_X = self.X[week_start:week_end]
            first_week_Y = self.Y[week_start:week_end]
            diff = self.splits[self.split_index] - i
            padding = first_week_X[:self.lookahead - diff]
            out_X = torch.cat((self.X[i:i + diff], padding), dim=0)
            out_Y = first_week_Y[self.lookahead - diff]
            self.split_index += 1
            return out_X, out_Y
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
        EXTRACT(YEAR FROM o.order_date) AS order_year,
        SUM(mi.quantity * om.quantity) AS total_quantity,
        (EXTRACT(YEAR FROM o.order_date) - (SELECT MIN(EXTRACT(YEAR FROM order_date)) FROM orders)) * 365 + EXTRACT(DOY FROM o.order_date) AS absolute_day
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

    # Insert data for missing dates for each ingredient
    split_mask = order_data["name"].ne(order_data["name"].shift())
    split_indices = np.flatnonzero(split_mask).tolist()[1:]
    split_indices.append(len(order_data))
    frames = [order_data.iloc[split_indices[i]:split_indices[i + 1]] for i in range(len(split_indices) - 1)]
    filled_frames = [fill_frame(frame) for frame in frames]
    order_data = pd.concat(filled_frames, ignore_index=True)
    print("Missing dates filled successfully for each ingredient.")
    
    # Engineer Relevant Features
    order_data["order_month_sin"] = date_sin(12).fit_transform(order_data[["order_month"]])
    order_data["order_month_cos"] = date_cos(12).fit_transform(order_data[["order_month"]])
    order_data["order_day_sin"] = date_sin(365).fit_transform(order_data[["order_day"]])
    order_data["order_day_cos"] = date_cos(365).fit_transform(order_data[["order_day"]])
    
    # Drop irrelevant columns
    order_data.drop(columns=["order_month", "order_day", "absolute_day"], inplace=True)
    print("Feature engineering completed successfully.") 

    return pd.get_dummies(
        order_data, 
        columns=["name"], 
        prefix="ingredient", 
        dtype=np.float32
        )
