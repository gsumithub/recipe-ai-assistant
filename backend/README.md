# Recipe AI Backend Spec

This is the Python agent backend powered by **FastAPI** and **Pydantic AI**. It handles intelligent recipe modification, ingredient expansion, and communicates with the Next.js frontend via the CopilotKit AG-UI protocol.

## Prerequisites

- Python 3.10+
- OpenAI API Key

## Setup Instructions

1. **Create a virtual environment:**
   ```bash
   python -m venv venv
   ```

2. **Activate the virtual environment:**
   - **Windows (PowerShell):**
     ```powershell
     .\venv\Scripts\Activate.ps1
     ```
   - **macOS/Linux:**
     ```bash
     source venv/bin/activate
     ```

3. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

4. **Configure environment variables:**
   Create a `.env` file or export your OpenAI API Key:
   ```bash
   export OPENAI_API_KEY="your-api-key"
   ```

5. **Start the FastAPI Server:**
   ```bash
   python main.py
   ```

The agent backend will start running at `http://localhost:8000`.
