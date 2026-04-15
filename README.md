# 🏭 Mission Control: IoT Manufacturing Pipeline & Dashboard

A full-stack, event-driven architecture designed to simulate, process, and visualize real-time IoT metrics from a manufacturing floor. 

This project utilizes **Apache Kafka** for high-throughput data ingestion, **FastAPI (Python)** for backend processing and API routing, and a **React (Vite)** frontend for real-time monitoring and dynamic rule building.

## ✨ System Architecture

The project is structured as a monorepo with three distinct layers:

### 1. 🐋 Infrastructure (`/Docker`)
Contains the `docker-compose.yml` required to spin up the local Apache Kafka broker and Zookeeper. This acts as the central nervous system for the manufacturing data streams.

### 2. ⚙️ Backend (`/Backend`)
Built with Python and FastAPI. It handles:
* **Data Generators:** Dedicated Python scripts (`Generator_L1_...`) that simulate IoT sensor data (Temperature, Vibration, OEE) for 6 different production lines and publish them to Kafka topics.
* **API & WebSockets:** `Calculator_API.py` serves REST endpoints for system configurations and exposes a WebSocket connection to stream live Kafka data to the browser.
* **Main Launcher:** `Main_Launcher.py` orchestrates the startup of the API and the data generators.

### 3. 🖥️ Frontend (`/Frontend`)
A modern, dark-themed React application built with Vite.
* **Live Dashboard:** Subscribes to backend WebSockets to display live KPI metrics and an auto-scrolling terminal feed.
* **Process Control:** REST integrations to toggle production lines on/off.
* **Visual Rule Builder:** A drag-and-drop interface allowing users to dynamically build calculation logic (e.g., `IF Temp > 85 THEN Set Warning`) and deploy it to the backend pipeline.

## 🚀 Getting Started

### Prerequisites
* [Docker Desktop](https://www.docker.com/products/docker-desktop/) (for Kafka)
* [Python 3.8+](https://www.python.org/downloads/)
* [Node.js 18+](https://nodejs.org/)

### Step 1: Start the Kafka Broker
Navigate to the Docker folder and spin up the containers:
```bash
cd Docker
docker-compose up -d
```

### Step 2: Start the Backend
Open a new terminal, navigate to the Backend folder, install dependencies, and launch the system:
```bash
cd Backend
pip install -r requirements.txt
```
(The backend should now be running on http://localhost:8000)

### Step 3: Start the Frontend
Open a third terminal, navigate to the Frontend folder, install node modules, and run the Vite development server:
```bash
cd Frontend
npm install
nom run dev
```
(The frontend will be available at http://localhost:5173 or similar based on your Vite config)
