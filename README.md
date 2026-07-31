# 🛡️ ShieldOps  
## Cybersecurity Threat Intelligence & Security Operations Platform


<p align="center">

<img src="https://img.shields.io/badge/FastAPI-Backend-009688?style=for-the-badge&logo=fastapi">

<img src="https://img.shields.io/badge/React-Frontend-61DAFB?style=for-the-badge&logo=react">

<img src="https://img.shields.io/badge/PostgreSQL-Database-336791?style=for-the-badge&logo=postgresql">

<img src="https://img.shields.io/badge/JWT-Security-orange?style=for-the-badge">

</p>


---

# 🚨 Overview

**ShieldOps** is a cybersecurity threat intelligence and security operations platform designed to help analysts monitor security events, manage threats, investigate alerts, and visualize security posture through a centralized dashboard.

The platform provides a complete workflow for handling:

- 🔐 User authentication
- 📂 Security logs
- 🚨 Security alerts
- 🌐 Threat indicators
- 📊 Security analytics
- ⚙️ Account management


---

# ✨ Features


## 🔐 Authentication & User Management

ShieldOps provides secure user management with:

✅ User registration  
✅ User login  
✅ JWT-based authentication  
✅ Protected API routes  
✅ Password hashing  
✅ Current user profile  
✅ Profile update  
✅ Password change  
✅ Logout functionality  


---

# 📊 Security Analytics Dashboard

A centralized security dashboard to monitor system activity.

Features:

- Security overview metrics
- Threat statistics
- Alert summary
- Threat severity distribution
- Security posture visualization


Analytics includes:

📈 Threat trends  
🚨 Alert counts  
🛡️ Risk overview  
📊 Severity analysis  


---

# 📂 Security Log Management

Security logs are collected and managed through the platform.

Capabilities:

- View security logs
- Monitor security activity
- Upload log files
- Track security events
- Analyze incoming data


---

# 🚨 Security Alert Management

ShieldOps provides alert tracking and investigation capabilities.

Features:

- View generated alerts
- Filter security alerts
- Track alert severity
- Update alert status
- Manage investigations


Supported severity levels:

🔴 Critical  
🟠 High  
🟡 Medium  
🟢 Low  


---

# 🌐 Threat Intelligence Module

A dedicated module for managing threat indicators.

Supported indicators:

- 🌍 IP Addresses
- 🔗 Domains
- 📄 Hash values
- ⚠️ Other threat artifacts


Features:

✅ View indicators  
✅ Search indicators  
✅ Filter threats  
✅ Analyze severity  
✅ Update indicators  
✅ Deactivate indicators  


---

# ⚙️ Settings & Security Management

Users can manage their account securely.

Features:

- Update profile information
- Change password
- View account details
- Manage sessions
- Logout securely


---

# 🏗️ System Architecture


```
                 User
                  |
                  |
          React Frontend
                  |
                  |
            FastAPI Backend
                  |
                  |
            PostgreSQL DB
                  |
        --------------------
        |        |         |
      Users    Logs     Alerts
                  |
             Indicators

```


---

# 🛠️ Tech Stack


## Frontend

⚛️ React.js  
🎨 Tailwind CSS  
📊 Recharts  
🔗 Axios  
🧭 React Router  


## Backend

⚡ FastAPI  
🐍 Python  
🗄️ SQLAlchemy ORM  
🔐 JWT Authentication  
🔑 Password Hashing  


## Database

🐘 PostgreSQL


---

# 📁 Project Structure


```
ShieldOps/

│
├── backend/
│
│   ├── app/
│   │
│   ├── api/
│   ├── models/
│   ├── schemas/
│   ├── services/
│   └── main.py
│
│
├── frontend/
│
│   ├── src/
│   │
│   ├── pages/
│   ├── components/
│   ├── layouts/
│   └── api/
│
│
└── README.md

```


---

# 🚀 Installation


## Backend Setup


Clone repository:

```bash
git clone https://github.com/Harshita-yadav12/ShieldOps.git

cd ShieldOps
```


Create virtual environment:

```bash
python -m venv .venv
```


Activate environment:

### Mac/Linux

```bash
source .venv/bin/activate
```


Install dependencies:

```bash
pip install -r requirements.txt
```


Run backend:

```bash
uvicorn app.main:app --reload
```


Backend runs on:

```
http://127.0.0.1:8000
```


---

# Frontend Setup


Move to frontend:

```bash
cd frontend
```


Install dependencies:

```bash
npm install
```


Start application:

```bash
npm run dev
```


---

# 🔒 Security Flow


```
User Login

      ↓

JWT Authentication

      ↓

Security Dashboard

      ↓

Logs Monitoring

      ↓

Threat Alerts

      ↓

Threat Intelligence

      ↓

Security Analysis

```

# 🔮 Future Improvements


Planned upgrades:

🤖 AI-based threat explanations

🧠 Advanced threat detection models

🎯 MITRE ATT&CK integration

🌍 IP reputation intelligence

📄 Automated security reports

☁️ Cloud deployment

🔔 Real-time notifications


---

# 🎯 Project Objective


ShieldOps aims to provide a unified security operations platform where analysts can monitor events, manage threats, investigate alerts, and understand security risks through an interactive dashboard.


---

# 👩‍💻 Developer


Built with ❤️ by

## Harshita Yadav


---

⭐ If you find this project useful, consider giving it a star!
