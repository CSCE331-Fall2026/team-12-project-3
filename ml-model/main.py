import os
import argparse
import json

from dataset import *
from neural_net import *


def main(hp_file: str, train_mode: str):
    df, splits = prepare_dataframe()
    with open(hp_file, "r") as f:
        hyperparameters = json.load(f)
        params = {
            "hidden_size": int(hyperparameters.get("hidden_size", 64)),
            "layers": int(hyperparameters.get("layers", 2)),
            "base_lr": float(hyperparameters.get("base_lr", 1e-3)),
            "min_lr": float(hyperparameters.get("min_lr", 1e-5)),
            "scaling_factor": float(hyperparameters.get("scaling_factor", 0.1)),
            "patience": int(hyperparameters.get("patience", 10)),
            "threshold": float(hyperparameters.get("threshold", 1e-4)),
            "weight_decay": float(hyperparameters.get("weight_decay", 1e-4))
        }
        if train_mode == "hyperparameter_tuning":
            train_model_cross_validation(df, **params)
        else:
            train_model_final(
                hyperparameters.get("model_folder", "dist"), 
                df, 
                **params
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

    main(args.hyperparameters, args.train_mode)
