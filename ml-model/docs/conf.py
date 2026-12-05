"""Sphinx configuration for the ml-model documentation."""

import os
import sys

# Make the modules in ml-model/ (dataset, neural_net, main) importable.
sys.path.insert(0, os.path.abspath(".."))

project = "ml-model"
copyright = "2026, Team 12"
author = "Team 12"
release = "0.1.0"
version = "0.1"

extensions = [
    "sphinx.ext.autodoc",
    "sphinx.ext.napoleon",
    "sphinx.ext.viewcode",
]

# The training modules import heavyweight or unavailable dependencies at module
# scope. Mocking them lets the documentation build without installing PyTorch,
# pandas, scikit-learn, etc.
autodoc_mock_imports = [
    "torch",
    "pandas",
    "numpy",
    "sklearn",
    "sqlalchemy",
    "psycopg",
    "dotenv",
    "huggingface_hub",
    "onnx",
    "onnxscript",
]

autodoc_typehints = "description"
autodoc_member_order = "bysource"

templates_path = ["_templates"]
exclude_patterns = ["_build", "Thumbs.db", ".DS_Store"]

html_theme = "alabaster"
html_title = "ml-model documentation"
