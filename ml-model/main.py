import argparse

from dataset import *
from neural_net import *


def main(hp_file: str, train_mode: str):
    df = prepare_dataframe()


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
    args = parser.parse_args()

    main(args.hyperparameters, args.train_mode)
