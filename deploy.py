#!/usr/bin/env python3
import subprocess
import sys

def main():
    subprocess.run([sys.executable, "manage.py", "start"], check=True)

if __name__ == "__main__":
    main()
