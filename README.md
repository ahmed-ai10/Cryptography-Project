# Cryptography Project

An educational cryptography toolkit with a React frontend and a FastAPI backend. It demonstrates classical ciphers, AES-GCM and RSA-OAEP, SHA-256 hashing, and password-strength analysis. Do not use classical ciphers or this demonstration app to protect real secrets.

## Project layout

- `frontend/` — React, TypeScript, and Vite application
- `backend/` — FastAPI API, cryptography services, tests, and password-model training code
- `passwords.csv` — feature dataset used to train the optional password-strength model

Generated files such as Python virtual environments, `node_modules`, Python caches, frontend build output, and the trained model are excluded by the root `.gitignore`. They can be recreated locally and should not be uploaded to GitHub. The dataset is about 12 MB, below GitHub's 25 MB browser-upload limit; Git is the recommended way to upload the project.

## Run the backend

Use Python 3.10 or newer. From the repository root, run:

```powershell
cd backend
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
python -m app.ml.train
uvicorn app.main:app --reload
```

The API is available at `http://127.0.0.1:8000`; Swagger docs are at `http://127.0.0.1:8000/docs`. Training reads `../passwords.csv` and generates `backend/models/password_strength_rf.joblib` locally. The model is intentionally not stored in GitHub because it exceeds GitHub's per-file limit. If you do not need password-strength analysis, you can skip the training step.

Run backend tests from `backend/` with:

```powershell
pytest
```

## Run the frontend

In a separate terminal, from the repository root:

```powershell
cd frontend
npm ci
npm run dev
```

Vite prints the local development URL (usually `http://localhost:5173`). The frontend currently uses mock functions for its tools; see `backend/README.md` for the API endpoints and integration notes.

## Upload to GitHub

From the repository root, initialize Git and upload the source files:

```powershell
git init
git add .
git status --short
git commit -m "Prepare project for GitHub"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
git push -u origin main
```

Review `git status --short` before committing. The root `.gitignore` prevents generated dependencies and the oversized model from being staged. Replace the remote URL with your repository's URL. If Git reports that a large file is already part of an earlier commit, ignoring it now is not enough; remove it from Git history (or start with a clean repository) before pushing.
