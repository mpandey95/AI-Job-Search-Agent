#!/usr/bin/env python3
"""
AI Career Agent - Cross-Platform Management Script
Supports Windows, macOS, and Linux.
Usage:
    python manage.py start       - Build and launch Docker services
    python manage.py stop        - Stop Docker services (with optional volume wipe)
    python manage.py status      - Show running containers status
    python manage.py logs        - View container API logs
    python manage.py run-local   - Run the FastAPI server directly on the host
"""

import os
import sys
import subprocess
import time
import shutil
import urllib.request
import urllib.error
import platform

PROJECT_DIR = os.path.dirname(os.path.abspath(__file__))
os.chdir(PROJECT_DIR)


def check_docker():
    """Check if Docker is running"""
    try:
        # Run a quick check command
        subprocess.run(
            ["docker", "ps"],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
            check=True
        )
        return True
    except (subprocess.CalledProcessError, FileNotFoundError):
        return False


def setup_env():
    """Set up and validate environment file"""
    env_file = ".env"
    env_example = ".env.example"

    if not os.path.exists(env_file):
        print("⚠️  .env file not found. Creating from .env.example...")
        if os.path.exists(env_example):
            shutil.copyfile(env_example, env_file)
            print(f"✅ Created .env file. Please edit and configure your GOOGLE_API_KEY.")
            print(f"   Path: {os.path.abspath(env_file)}")
        else:
            print("❌ Error: .env.example not found. Cannot set up environment.")
            sys.exit(1)
        sys.exit(0)

    # Check for placeholder API key
    with open(env_file, "r") as f:
        content = f.read()
    
    if "GOOGLE_API_KEY=your_google_api_key_here" in content or "GOOGLE_API_KEY=AIzaSyxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx" in content:
        print("⚠️  Warning: GOOGLE_API_KEY is still configured as a placeholder in .env.")
        print("   Please edit your .env file and paste a valid Gemini API key to proceed.")
        print(f"   Path: {os.path.abspath(env_file)}")
        sys.exit(1)


def check_api_health():
    """Poll health check using Python standard library (cross-platform instead of curl)"""
    url = "http://localhost:8000/health"
    print("🏥 Checking API health...")
    
    for i in range(1, 31):
        try:
            with urllib.request.urlopen(url, timeout=2) as response:
                if response.status == 200:
                    return True
        except (urllib.error.URLError, ConnectionResetError):
            pass
        
        print(f"  Attempt {i}/30: API not ready yet, retrying...")
        time.sleep(2)
        
    return False


def cmd_start():
    """Build and start the application in Docker"""
    setup_env()

    if not check_docker():
        print("❌ Error: Docker is not running or not installed.")
        print("   Please start Docker Desktop and try again.")
        sys.exit(1)

    print("🐳 Building Docker images...")
    subprocess.run(["docker-compose", "build"], check=True)

    print("\n🚀 Starting services...")
    subprocess.run(["docker-compose", "up", "-d"], check=True)

    print("\n⏳ Waiting for API to boot up...")
    time.sleep(5)

    if check_api_health():
        print("\n✅ Deployment successful!")
        print("\n📊 Services Status:")
        subprocess.run(["docker-compose", "ps"])
        print("\n🌐 Access the application:")
        print("  - Web Dashboard & API: http://localhost:8000")
        print("  - API Interactive Docs: http://localhost:8000/docs")
        print("  - Health Endpoint: http://localhost:8000/health")
    else:
        print("\n❌ API failed to start or respond to health checks.")
        print("🐳 Fetching container logs...")
        subprocess.run(["docker-compose", "logs", "api"])
        sys.exit(1)


def cmd_stop():
    """Stop running Docker services"""
    print("🛑 Stopping Career Pilot services...")
    subprocess.run(["docker-compose", "down"], check=True)
    print("✅ All services stopped.")

    # Optional volume cleanup prompt
    try:
        wipe = input("\n⚠️  Do you want to clear databases and remove persistent volumes? (y/N): ").strip().lower()
        if wipe in ('y', 'yes'):
            subprocess.run(["docker-compose", "down", "-v"], check=True)
            print("✅ Persistent data volumes removed.")
    except (KeyboardInterrupt, EOFError):
        pass


def cmd_status():
    """Show service containers status"""
    if not check_docker():
        print("❌ Error: Docker is not running.")
        sys.exit(1)
    subprocess.run(["docker-compose", "ps"])


def cmd_logs():
    """Tail API service logs"""
    if not check_docker():
        print("❌ Error: Docker is not running.")
        sys.exit(1)
    try:
        subprocess.run(["docker-compose", "logs", "-f", "api"])
    except KeyboardInterrupt:
        print("\nExiting logs view.")


def cmd_run_local():
    """Run FastAPI locally without Docker (fallback support)"""
    setup_env()
    print("🐍 Starting local execution...")

    # Find python virtualenv or fallback to system python
    venv_python = os.path.join(PROJECT_DIR, "venv", "bin", "python")
    if platform.system() == "Windows":
        venv_python = os.path.join(PROJECT_DIR, "venv", "Scripts", "python.exe")

    python_bin = venv_python if os.path.exists(venv_python) else sys.executable
    print(f"⚙️  Using Python: {python_bin}")

    try:
        subprocess.run([python_bin, "main.py"])
    except KeyboardInterrupt:
        print("\n🛑 Local server stopped.")


def main():
    if len(sys.argv) < 2:
        print(__doc__)
        sys.exit(1)

    command = sys.argv[1].lower()

    if command == "start":
        cmd_start()
    elif command == "stop":
        cmd_stop()
    elif command == "status":
        cmd_status()
    elif command == "logs":
        cmd_logs()
    elif command == "run-local":
        cmd_run_local()
    else:
        print(f"❌ Unknown command: {command}")
        print(__doc__)
        sys.exit(1)


if __name__ == "__main__":
    main()
