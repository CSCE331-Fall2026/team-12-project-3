import os
import torch
import pandas as pd
from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.engine import URL


# Define custom dataset class
class WindowedDataset(torch.utils.data.Dataset):
    pass


# Create db engine
def prepare_dataframe():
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

    # Engineer Relevant Features
   

