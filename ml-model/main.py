import os
import argparse
import json

from dotenv import load_dotenv

from dataset import *
from neural_net import *


def main(hp_file: str, train_mode: str, model_folder: str):
    """Load the data and run the requested training mode.

    Reads the database connection settings from the ``.env`` file. In
    ``hyperparameter_tuning`` mode the model is scored with time-series
    cross-validation. In ``final_training`` mode it is trained on all
    data, exported to ``model_folder``, and uploaded to the Hugging Face
    Hub using the ``HF_USERNAME`` and ``HF_TOKEN`` environment variables.

    Args:
        hp_file: Path to the JSON file holding the hyperparameters.
        train_mode: Either ``"hyperparameter_tuning"`` or
            ``"final_training"``.
        model_folder: Directory that receives the exported model.
    """
    load_dotenv()
    df = prepare_dataframe()
    with open(hp_file, "r") as f:
        hyperparameters = json.load(f)
        params = {
            "hidden_size": int(hyperparameters.get("hidden_size", 64)),
            "layers": int(hyperparameters.get("layers", 2)),
            "base_lr": float(hyperparameters.get("base_lr", 1e-3)),
            "min_lr": float(hyperparameters.get("min_lr", 1e-5)),
            "T_max": int(hyperparameters.get("T_max", 20)),
            "last_epoch": int(hyperparameters.get("last_epoch", -1)),
            "weight_decay": float(hyperparameters.get("weight_decay", 1e-4))
        }
        if train_mode == "hyperparameter_tuning":
            train_model_cross_validation(df, **params)
        else:
            if not os.path.exists(model_folder):
                os.makedirs(model_folder)
            train_model_final(
                model_folder,
                df, 
                **params
                )
            upload_model(
                os.getenv("HF_USERNAME", ""),
                os.getenv("HF_TOKEN", ""),
                model_folder
                )


if __name__ == "__main__":
    parser = argparse.ArgumentParser(
        description="Train and evaluate the predictive restocking model."
        )
    parser.add_argument(
        "--hyperparameters", 
        type=str, 
        default="hyperparameters.json", 
        help="Path to the hyperparameters JSON file."
        )
    parser.add_argument(
        "--train-mode", 
        type=str, 
        choices=["hyperparameter_tuning", "final_training"], 
        default="hyperparameter_tuning", 
        help="Mode of training: hyperparameter tuning or final training."
        )
    parser.add_argument(
        "--model-folder", 
        type=str, 
        default="dist", 
        help="Folder to save the trained model."
        )
    args = parser.parse_args()

    main(args.hyperparameters, args.train_mode, args.model_folder)
