"""Совместимый вход в модульную сборку."""
from pathlib import Path
import runpy
if __name__=="__main__":
    runpy.run_path(str(Path(__file__).resolve().parents[2]/"tools/build.py"),run_name="__main__")
