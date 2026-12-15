# Ceylon Translate

A web-based English–Sinhala translation application built with React, Node.js, Express, and MongoDB. The backend integrates Google Cloud Translation and Google Cloud Text-to-Speech.

> **Important:** This repository contains application source code. You must create your own MongoDB database, Google Cloud project/service-account credentials and Gmail app password. Never commit MongoDB passwords or credential files(.env) or Google Cloud keys.

## Contents

- [Features](#features)
- [Technology stack](#technology-stack)
- [Requirements](#requirements)
- [1-install-nodejs-and-npm](#1-install-nodejs-and-npm)
- [2-install-and-start-mongodb](#2-install-and-start-mongodb)
- [3-create-the-google-cloud-project-and-credentials](#3-create-the-google-cloud-project-and-credentials)
- [4-configure-gmail-for-verification-emails](#4-configure-gmail-for-verification-emails)
- [5-configure-the-backend-environment-file](#5-configure-the-backend-environment-file)
- [6-install-project-dependencies](#6-install-project-dependencies)
- [7-run-the-application](#7-run-the-application)
- [8-create-and-check-the-mongodb-database](#8-create-and-check-the-mongodb-database)
- [9-google-cloud-costs-and-budget-control](#9-google-cloud-costs-and-budget-control)
- [10-troubleshooting](#10-troubleshooting)
- [11-publish-to-github](#11-publish-to-github)
- [Security notes](#security-notes)

## Features

- User registration and login
- Password hashing and JWT-based login
- User profile and administration functions
- English/Sinhala text translation
- Image-to-text translation workflow (OCR followed by translation)
- PDF translation workflow
- Text-to-speech audio generation
- Translation history
- Email verification-code workflow for password reset

Some features require working Google Cloud credentials, a configured Gmail account, and a running MongoDB database.

## Technology stack

| Layer | Technology |
|---|---|
| Frontend | React 18, React Router, Bootstrap |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Translation | Google Cloud Translation (Node.js client, v2 API) |
| Text-to-speech | Google Cloud Text-to-Speech |
| OCR | Tesseract.js |
| PDF processing | pdf-parse and PDF libraries |
| Authentication | bcryptjs and JSON Web Tokens |
| Email | Nodemailer with Gmail SMTP |

## Requirements

For local development on Windows:

- Windows 10 or Windows 11
- Node.js **22 LTS** (the project README specifies Node 22)
- npm (installed with Node.js)
- MongoDB Community Server, or a MongoDB Atlas database
- Visual Studio Code (recommended)
- A Google account for Google Cloud
- A Gmail account with a Google App Password for password-reset emails

The application is configured to use:

| Service | Local address / port |
|---|---|
| React frontend | `http://localhost:3000` |
| Express backend | `http://localhost:3017` |
| Local MongoDB | `mongodb://127.0.0.1:27017` |

---

## 1. Install Node.js and npm

Node.js runs the backend and npm installs the project packages.

1. Open the official Node.js website: <https://nodejs.org/en/download>.
2. Download the **Windows x64 Installer (.msi)** for Node.js 22 LTS.
3. Run the downloaded installer.
4. Accept the licence and keep the default installation options.
5. Ensure the option to add Node.js to `PATH` is enabled.
6. Finish the installation.
7. Close and reopen Command Prompt or VS Code terminals.

Verify the installation:

```powershell
node --version
npm --version
```

The Node version should show `v22.x.x`. npm should also print a version number.

If Windows says that `node` or `npm` is not recognised, restart the terminal or computer. If it still fails, check that Node.js is installed and its installation folder is in the Windows `PATH`.

Official documentation: <https://nodejs.org/en/download>

## 2. Install and start MongoDB

The application uses MongoDB through Mongoose. You can use a local MongoDB installation or MongoDB Atlas. Choose **one** option.

### Option A — MongoDB Community Server (local database)

1. Open the official MongoDB Community download page: <https://www.mongodb.com/try/download/community>.
2. Select:
   - Version: a current stable Community Server version
   - Platform: Windows
   - Package: MSI
3. Download and run the MSI installer.
4. Select **Complete** installation.
5. In Service Configuration, enable **Install MongoD as a Service**.
6. Keep the default service name and default data/log paths unless you have a reason to change them.
7. MongoDB Compass is optional, but recommended if you want a graphical way to inspect the database.
8. Finish the installation.

MongoDB normally runs as a Windows service. Open PowerShell and check/start it:

```powershell
Get-Service MongoDB
```

If the service is stopped, start it:

```powershell
net start MongoDB
```

If it is already running, Windows may report that the service has already started.

Install MongoDB Shell (`mongosh`) separately if it was not included:

<https://www.mongodb.com/docs/mongodb-shell/install/>

Test the connection:

```powershell
mongosh "mongodb://127.0.0.1:27017"
```

At the MongoDB shell prompt, run:

```javascript
show dbs
```

To leave the shell:

```javascript
exit
```

### Option B — MongoDB Atlas (cloud database)

Use Atlas if you do not want to install MongoDB Server on your computer.

1. Open <https://www.mongodb.com/cloud/atlas> and create an account.
2. Create a new project.
3. Create a database deployment. Choose the free/shared option if it is available for your region and current account.
4. Create a **database user** with a username and a strong password. This is separate from your MongoDB website login.
5. In **Network Access**, add your current public IP address. Avoid allowing access from `0.0.0.0/0` for a production database.
6. Open the deployment and select **Connect**.
7. Choose **Drivers** and select Node.js.
8. Copy the connection string. It will look similar to:

```text
mongodb+srv://<db_username>:<db_password>@<cluster-address>/ceylontranslate?retryWrites=true&w=majority
```

9. Replace `<db_username>`, `<db_password>`, and `<cluster-address>` with your own values.
10. URL-encode special characters in the database password (for example, `@` becomes `%40`).
11. Put this connection string in `MONGO_URL` in `backend/.env` (explained below).

Atlas setup guide: <https://www.mongodb.com/docs/atlas/getting-started/>

**Do not use both database connection strings at the same time.** The `MONGO_URL` value determines which database the backend connects to.

## 3. Create the Google Cloud project and credentials

Google Cloud is used by this project for:
- Cloud Translation API — translating text.
- Cloud Text-to-Speech API — converting text into MP3 speech.

The code reads one service-account JSON object from the `CREDENTIALS` environment variable. You do not need to paste a Google API key into the React frontend. Use a service account for the backend.

### 3.1 Create a Google Cloud project

1. Open <https://console.cloud.google.com/>.
2. Sign in with your Google account.
3. Open the project selector at the top of the page.
4. Select **New Project**.
5. Enter a project name, for example `Ceylon-Translate`.
6. Select **Create**.
7. Select the new project.

### 3.2 Enable billing

1. Open **Billing** in Google Cloud Console.
2. Link a billing account to the project.
3. Add a payment method if Google requires one.
4. Confirm that the project is linked to the correct billing account.

Google Cloud may require a billing account even when your usage is within a free allowance. A free allowance is not the same as a guarantee that no charge can occur.

### 3.3 Enable the required APIs

In Google Cloud Console:

1. Open **APIs & Services → Library**.
2. Search for **Cloud Translation API**.
3. Open it and click **Enable**.
4. Return to the API Library.
5. Search for **Cloud Text-to-Speech API**.
6. Open it and click **Enable**.

Direct documentation:
- Translation setup: <https://cloud.google.com/translate/docs/setup>
- Text-to-Speech: <https://cloud.google.com/text-to-speech/docs>

### 3.4 Create a service account

1. Open **IAM & Admin → Service Accounts**.
2. Select **Create Service Account**.
3. Enter a name such as `ceylon-translate-backend`.
4. Add a description such as `Backend access for Ceylon Translate APIs`.
5. Select **Create and Continue**.
6. Grant only the API permissions needed by the project. Use the least-privilege roles offered for Cloud Translation and Cloud Text-to-Speech in your project.
7. Finish creating the service account.

### 3.5 Create and download the JSON key

1. Open the service account you created.
2. Open its **Keys** tab.
3. Select **Add Key → Create new key**.
4. Select **JSON**.
5. Click **Create**.
6. Google downloads a JSON key file.

The JSON file contains a private key. Treat it like a password. Do not upload it to GitHub, send it in screenshots, or put it inside the React frontend.

### 3.6 Add the service-account credentials to the backend environment

This project currently uses:

```javascript
const CREDENTIALS = JSON.parse(process.env.CREDENTIALS);
```

Therefore, `CREDENTIALS` must contain valid JSON text.

Open the downloaded JSON key file in a text editor. It contains fields similar to:

```json
{
  "type": "service_account",
  "project_id": "your-google-cloud-project-id",
  "private_key_id": "your-private-key-id",
  "private_key": "-----BEGIN PRIVATE KEY-----\nYOUR_PRIVATE_KEY_CONTENT\n-----END PRIVATE KEY-----\n",
  "client_email": "your-service-account@your-project.iam.gserviceaccount.com",
  "client_id": "your-client-id",
  "token_uri": "https://oauth2.googleapis.com/token"
}
```

The example above is only a format illustration. **Do not use these example values.** Use the complete JSON content downloaded from your own Google Cloud project.

For this project's `.env` file, put the JSON on one line. Preserve the `\n` characters inside the private key value. For example:

```dotenv
CREDENTIALS={"type":"service_account","project_id":"YOUR_PROJECT_ID","private_key_id":"YOUR_KEY_ID","private_key":"-----BEGIN PRIVATE KEY-----\nYOUR_PRIVATE_KEY\n-----END PRIVATE KEY-----\n","client_email":"YOUR_SERVICE_ACCOUNT_EMAIL","client_id":"YOUR_CLIENT_ID","token_uri":"https://oauth2.googleapis.com/token"}
```

Replace the example values with your own downloaded JSON fields. Keep the JSON valid: use double quotes and do not add comments inside it.

**Alternative:** For a production deployment, prefer a supported workload identity or attached service account instead of storing a long-lived service-account key. The current application code specifically expects the `CREDENTIALS` JSON environment variable, so changing to Application Default Credentials requires a code change.

---

## 4. Configure Gmail for verification emails

The backend uses Nodemailer and Gmail SMTP to send password-reset verification codes.

1. Use a Gmail account that you control.
2. Enable **2-Step Verification** for that Google account.
3. Open the Google Account security settings: <https://myaccount.google.com/security>.
4. Find **App passwords**. Google may require you to search for it in your account settings.
5. Create an app password for this application.
6. Copy the generated app password.
7. Use your Gmail address as `MAIL_USER`.
8. Use the app password as `MAIL_PASS`.

Do not use your normal Gmail password. Do not commit the app password to GitHub.

If App Passwords is unavailable, check Google's account eligibility and security requirements. Some managed or protected accounts do not allow app passwords.

---

## 5. Configure the backend environment file

The backend includes a template:

```text
backend/.env.example
```

Create your own environment file:

1. Open the project folder.
2. Open the `backend` folder.
3. Copy `.env.example`.
4. Rename the copy to `.env` (make sure it is not named `.env.txt`).
5. Open `backend/.env` in VS Code.
6. Replace the placeholder values with your own configuration.

### Example `backend/.env`

```dotenv
PORT=3017
FRONTEND_ORIGIN=http://localhost:3000,http://localhost:3001

# Option A: local MongoDB
MONGO_URL=mongodb://127.0.0.1:27017/ceylontranslate

# Option B: MongoDB Atlas
# MONGO_URL=mongodb+srv://DB_USERNAME:DB_PASSWORD@YOUR_CLUSTER/ceylontranslate?retryWrites=true&w=majority

JWT_SECRET=REPLACE_WITH_A_RANDOM_SECRET_AT_LEAST_32_CHARACTERS_LONG

# Paste your complete Google service-account JSON on one line.
CREDENTIALS={"type":"service_account","project_id":"YOUR_PROJECT_ID","private_key_id":"YOUR_KEY_ID","private_key":"-----BEGIN PRIVATE KEY-----\nYOUR_PRIVATE_KEY\n-----END PRIVATE KEY-----\n","client_email":"YOUR_SERVICE_ACCOUNT_EMAIL","client_id":"YOUR_CLIENT_ID","token_uri":"https://oauth2.googleapis.com/token"}

MAIL_USER=your-gmail-address@gmail.com
MAIL_PASS=your-16-character-gmail-app-password
```

> Optional and unused: the code reads `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` and `GOOGLE_REDIRECT_URL` in `backend/config.js`, but no feature uses them. You do not need to set them.

### What each setting means

| Setting | What you must enter |
|---|---|
| `PORT` | Backend port. Keep `3017` for the current frontend configuration. |
| `FRONTEND_ORIGIN` | Comma-separated frontend origins allowed to call the backend. |
| `MONGO_URL` | Your local MongoDB URI or Atlas connection string. |
| `JWT_SECRET` | A long, random, private string used to sign login tokens. |
| `CREDENTIALS` | Complete Google service-account JSON, stored as one-line JSON text. |
| `MAIL_USER` | Gmail address used to send verification emails. |
| `MAIL_PASS` | Gmail App Password, not your normal Gmail password. |

Generate a random JWT secret in PowerShell (the backend refuses to start if the secret is missing or shorter than 32 characters):

```powershell
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Copy the output into `JWT_SECRET`.

### Important frontend/backend URL setting

The frontend source currently sends requests to the backend at:

```text
http://localhost:3017
```

If you change the backend port, search the frontend source for `localhost:3017` and update those API URLs to match. For local development, leave the backend port as `3017`.

---

## 6. Install project dependencies

### 6.1 Download or clone the repository

If you are using Git:

```powershell
git clone YOUR_GITHUB_REPOSITORY_URL
```

Replace `YOUR_GITHUB_REPOSITORY_URL` with your actual GitHub repository URL.

Or, if you downloaded the ZIP from GitHub:

1. Open your Downloads folder.
2. Right-click the ZIP file.
3. Select **Extract All**.
4. Open the extracted `ceylon-translate` folder.

### 6.2 Open the project in Visual Studio Code

1. Install VS Code from <https://code.visualstudio.com/>.
2. Open VS Code.
3. Select **File → Open Folder**.
4. Select the main `ceylon-translate` project folder (the folder containing `backend` and `frontend`).
5. Select **Open**.

The folder structure should look like:

```text
ceylon-translate/
│
├── backend/
│   ├── controllers/
│   ├── db/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── .env.example
│   ├── index.js
│   └── package.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   └── package.json
│
└── README.md
```

### 6.3 Allow npm to run in PowerShell (Windows only, once)

If `npm` shows **"running scripts is disabled on this system"**, run this once in the VS Code terminal and answer `Y` if asked:

```powershell
Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
```

It changes the setting for your Windows user only. If you cannot change it (for example on a work or school PC), type `npm.cmd` instead of `npm` (for example `npm.cmd install`).

### 6.4 Install backend packages

1. In VS Code, select **Terminal → New Terminal**.
2. Run:

```powershell
cd backend
npm install
```

Wait until npm finishes installing the packages.

### 6.5 Install frontend packages

Open a **second terminal** in VS Code. Run:

```powershell
cd frontend
npm install
```

Wait until npm finishes installing the packages.

You only need to run `npm install` again if dependencies change, or if you delete the `node_modules` folder.

---

## 7. Run the application

You need MongoDB, the backend, and the frontend running.

### Step 1 — Start MongoDB

For a local installation, open PowerShell:

```powershell
net start MongoDB
```

If you use MongoDB Atlas, there is no local MongoDB service to start. Make sure your Atlas cluster is available and your IP address is allowed.

### Step 2 — Start the backend

In VS Code, open a terminal:

```powershell
cd backend
npm start
```

The backend uses `nodemon` and should display a message similar to:

```text
Db Connected
listening to port 3017
```

Keep this terminal open.

If you see a MongoDB connection error, check `MONGO_URL` and whether the database is running. If you see a Google credentials error, check the `CREDENTIALS` JSON in `backend/.env`.

### Step 3 — Start the frontend

Open a **new terminal** in VS Code. Do not stop the backend terminal.

```powershell
cd frontend
npm start
```

React should open the application in your browser. If it does not, open:

<http://localhost:3000>

Keep both the backend and frontend terminals open while using the application.

### Step 4 — Create an account and test

1. Open the application at <http://localhost:3000>.
2. Select **Register** (top right, or **Create an account** on the login page).
3. Fill in the form. The password needs at least 8 characters with an upper-case letter, a lower-case letter, a number and a symbol.
4. Log in with that account.
5. Test text translation.
6. Test image and PDF translation.
7. Test Text to Speech.
8. Check Translator History.
9. Test password reset only after Gmail has been configured (see section 4). Without `MAIL_USER` and `MAIL_PASS` the backend answers that password-reset email is not configured.

Translation, image, PDF and speech features only work with valid Google Cloud credentials and active billing (section 3).

### Step 5 — Create the first administrator

There is **no default admin account**, and public registration only creates normal `user` accounts. Make the first admin yourself:

1. Register a normal account in the application (Step 4).
2. Open **MongoDB Compass** and connect to `mongodb://127.0.0.1:27017` (or your Atlas connection string).
3. Open the `ceylontranslate` database, then the `users` collection. Click **Refresh** if you do not see it.
4. Find your account and click the **pencil (edit)** icon.
5. Change `role` from `user` to `admin` and click **Update**.
6. In the application, **log out and log in again**.

Using `mongosh` instead:

```javascript
use ceylontranslate
db.users.updateOne({ email: "your-email@example.com" }, { $set: { role: "admin" } })
```

Administrators can then:
- open the **Users** page to search, edit and delete users and download the user list;
- add more administrators from the **Add admin** page (administrator-only);
- not see the translation pages with that account, so keep a second normal account for translating.

Further admin accounts must be created by a logged-in admin. They cannot be created by public registration.

Do not use a real password that you use on other websites for a development test account.

### Stop the application

In each terminal, press:

```text
Ctrl + C
```

This stops the process running in that terminal. Stop the frontend and backend separately.

### Start it again later

Open VS Code and the project folder. Then use two terminals:

**Terminal 1 — Backend**

```powershell
cd backend
npm start
```

**Terminal 2 — Frontend**

```powershell
cd frontend
npm start
```

---

## 8. Create and check the MongoDB database

You do **not** need to create SQL tables or run a SQL script. This application uses MongoDB.

The backend connects through:

```javascript
mongoose.connect(process.env.MONGO_URL)
```

The local connection string in the example points to a database named:

```text
ceylontranslate
```

MongoDB creates the database and collections when the application first writes documents. The project defines its data structures using Mongoose models in:

```text
backend/models/
```

Relevant model files include:

- `userModel.js` — user account data.
- `translaterHistoryModel.js` — translation history.

### View the database using MongoDB Compass

1. Install MongoDB Compass: <https://www.mongodb.com/products/tools/compass>.
2. Open Compass.
3. For a local database, connect using:

```text
mongodb://127.0.0.1:27017
```

4. Select **Connect**.
5. Register a test account or create a translation in the application.
6. Refresh the database list.
7. Look for `ceylontranslate` and its collections.

If the database does not appear immediately, check that the backend successfully connected and that an operation has written data.

### View the database using mongosh

Connect:

```powershell
mongosh "mongodb://127.0.0.1:27017"
```

Select the application database:

```javascript
use ceylontranslate
```

List collections:

```javascript
show collections
```

Count documents in a collection:

```javascript
db.users.countDocuments()
```

The exact collection name may be pluralised by Mongoose. Run `show collections` first and use the collection name shown by your database.

---

## 9. Google Cloud costs and budget control

Google Cloud services are usage-based. The actual amount depends on the number of characters processed, the selected model/voice, document processing, region, and current Google pricing.

The following are reference prices from Google's published pricing pages. They are in **US dollars (USD)**, not Sri Lankan rupees (LKR). Prices and free allowances can change, so check the official pages before using the application with real users.

### 9.1 Cloud Translation

The current Cloud Translation pricing page lists a monthly free allowance of **500,000 characters** for standard NMT text translation, applied as a monthly credit. Usage above that level is listed at approximately:

- **US$20 per 1 million characters** for standard NMT text translation.
- **This project does not call Google's document-translation endpoint for PDFs.** Its PDF controller extracts text with `pdf-parse` and sends that extracted text to the regular Translation API. Therefore, PDF translation in this code is generally metered by the extracted text characters, not by Google's per-page document-translation rate. Image translation also uses OCR followed by text translation.

Example for standard NMT text translation, assuming one target language:

| Monthly input characters | Indicative charge |
|---:|---:|
| 100,000 | Within the listed monthly free allowance |
| 500,000 | Within the listed monthly free allowance |
| 1,000,000 | About US$10 after the 500,000-character allowance |
| 2,000,000 | About US$30 after the 500,000-character allowance |

These are simplified examples and do not include other Google Cloud services, taxes, or different translation models. Whitespace and other submitted characters can count toward usage.

Official pricing: <https://cloud.google.com/translate/pricing>

### 9.2 Cloud Text-to-Speech

Text-to-Speech is billed by the number of characters sent for speech synthesis. Google's pricing currently lists free monthly allowances and different rates depending on the voice family. Examples shown on the pricing page include:

| Voice family | Monthly free allowance | Published rate after free allowance |
|---|---:|---:|
| Standard | 4 million characters | About US$4 per 1 million characters |
| WaveNet | 1 million characters | Check current pricing |
| Neural2 | 1 million characters | About US$16 per 1 million characters |

The current project requests an `en-US` neutral voice without specifying a voice name. Confirm the actual voice family and applicable price in the Google Cloud pricing page and usage reports.

Official pricing: <https://cloud.google.com/text-to-speech/pricing>

### 9.3 Other possible expenses

- Google Cloud billing account and any other enabled services.
- MongoDB Atlas if you select a paid cluster or exceed the free tier.
- Internet/data usage.
- Hosting, domain names, and server costs if you deploy the application publicly.
- Email provider limits or costs if you move away from Gmail.

Local MongoDB Community Server is free to use. Atlas free/shared availability, limits, and eligibility depend on the current offering.

### 9.4 Set a Google Cloud budget

A budget is a monitoring and alerting tool; it is **not automatically a hard spending limit**.

1. Open Google Cloud Console.
2. Select **Billing**.
3. Select **Budgets & alerts**.
4. Select **Create Budget**.
5. Select the billing account or project.
6. Set a small monthly test budget that you can afford.
7. Add alert thresholds such as 50%, 80%, and 100%.
8. Save the budget.
9. Check **Billing → Reports** regularly to see actual usage.

Also review API quotas and set appropriate usage limits where available. Do not assume a budget alert will stop API requests.

---

## 10. Troubleshooting

### `node` or `npm` is not recognised

- Reinstall Node.js 22 LTS.
- Ensure the installer adds Node.js to `PATH`.
- Close and reopen VS Code.
- Run `node --version` and `npm --version` again.

### `npm install` fails

- Check your internet connection.
- Confirm that you are in the correct folder (`backend` or `frontend`).
- Check the Node.js version.
- Read the first meaningful error in the terminal rather than only the last line.

### Backend cannot connect to MongoDB

- Confirm the MongoDB service is running if using local MongoDB.
- Check that `MONGO_URL` is correct.
- For Atlas, check the database username/password and Network Access IP allowlist.
- URL-encode special characters in the Atlas password.

### `CREDENTIALS` JSON parse error

- Make sure `backend/.env` contains a single-line valid JSON value for `CREDENTIALS`.
- Use the downloaded service-account JSON values.
- Keep the private key's escaped `\n` sequences.
- Do not put extra quotation marks around the entire JSON object.
- Do not add comments inside the JSON value.

### Google API permission or disabled API error

- Confirm the correct Google Cloud project is selected.
- Confirm Cloud Translation API and Cloud Text-to-Speech API are enabled.
- Confirm billing is linked.
- Confirm the service account belongs to that project and has the necessary access.
- Check the Google Cloud API dashboard for errors and quota restrictions.

### Translation or Text-to-Speech does not work

- Confirm the backend is running.
- Check the backend terminal for Google API errors.
- Confirm the `CREDENTIALS` JSON is correct.
- Confirm that the required API is enabled and billing is active.
- Check the API quota and billing status.

### Verification email is not received

- Confirm `MAIL_USER` is your Gmail address.
- Confirm `MAIL_PASS` is a Gmail App Password.
- Confirm 2-Step Verification and App Password eligibility.
- Check Spam/Junk.
- Check the backend terminal for Nodemailer errors.

### Frontend cannot reach backend

- Confirm backend is listening on port `3017`.
- Confirm frontend API requests point to `http://localhost:3017`.
- Check browser Developer Tools → Console and Network.
- Check the backend terminal for errors.

### `npm` says "running scripts is disabled on this system"

Run `Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned` once (see section 6.3), or use `npm.cmd` instead of `npm`.

### Backend crashes with `Cannot read properties of undefined (reading 'prototype')`

This comes from a very new Node.js version (for example Node 26) that removed `SlowBuffer`. The backend has a small fix at the top of `backend/index.js`, but the tested version is **Node.js 22 LTS**. If you still see the error, install Node.js 22 LTS.

### Backend exits with a `JWT_SECRET` message

`JWT_SECRET` in `backend/.env` is missing or shorter than 32 characters. Generate one with the command in section 5.

### Login says "No account found" or "Wrong password"

The email is not registered, or the password is wrong. Passwords are case-sensitive. Use **Forgot password** only after Gmail is configured.

### I cannot see Admin pages

Your account's `role` must be `admin` in MongoDB, and you must log out and log in again. See "Step 5 — Create the first administrator".

### Port 3000 is already in use

React may ask whether to use another port. Choose the alternative only if you understand that the application will then open at a different address.

---

## 11. Publish to GitHub

1. Install Git: <https://git-scm.com/downloads>.
2. On GitHub, create a **new, empty** repository. Do not reuse an older repository whose history ever contained keys or passwords.
3. In the VS Code terminal, inside the `ceylon-translate` folder, run:

```powershell
git init
git add .
git status
```

4. Read the `git status` list. **`backend/.env` must not appear.** If it does, stop and check `.gitignore`.
5. Then run:

```powershell
git commit -m "Ceylon Translate"
git branch -M main
git remote add origin https://github.com/YOUR_NAME/YOUR_REPO.git
git push -u origin main
```

Do not use the GitHub website's "upload files" button with a folder that contains your real `.env`, because it ignores `.gitignore`. If a secret was ever pushed, revoke it (delete the Google key, change the MongoDB and Gmail passwords) even after you remove it from the repository.

## Security notes

- **Never commit `backend/.env`.**
- Never commit a Google service-account JSON key.
- Never commit Gmail App Passwords, JWT secrets, or MongoDB credentials.
- Keep all Google Cloud credentials in the backend, never in React frontend source code.
- Use a strong, unique MongoDB password and JWT secret.
- Restrict Atlas Network Access; do not leave `0.0.0.0/0` open for a production database.
- Use a least-privilege service account.
- Rotate credentials immediately if they are accidentally exposed.
- Before deploying publicly, review authentication, password-reset verification, API rate limiting, file-upload validation, CORS, and secret management.

Check that `.gitignore` excludes at least:

```gitignore
node_modules/
.env
.env.*
!.env.example
*.log
output.mp3
```

If `.env` or a private key was committed in the past, deleting it in a later commit does not remove it from Git history. Revoke/rotate the exposed credential.

## Official documentation

- Node.js downloads: <https://nodejs.org/en/download>
- MongoDB Community Server on Windows: <https://www.mongodb.com/docs/manual/administration/install-community-windows/>
- MongoDB Atlas: <https://www.mongodb.com/docs/atlas/>
- Google Cloud Translation setup: <https://cloud.google.com/translate/docs/setup>
- Google Cloud Translation pricing: <https://cloud.google.com/translate/pricing>
- Google Cloud Text-to-Speech docs: <https://cloud.google.com/text-to-speech/docs>
- Google Cloud Text-to-Speech pricing: <https://cloud.google.com/text-to-speech/pricing>
- Google Cloud budgets: <https://cloud.google.com/billing/docs/how-to/budgets>

---

**Ceylon Translate** — translate with confidence.

## Security behaviour in this version

- Public registration always creates a standard `user` account; a client cannot choose the `admin` role. Administrator account creation is available only through the authenticated administrator-only `/auth/adminRegister` endpoint.
- Login tokens are signed with HS256 and expire after two hours. Protected API calls must send `Authorization: Bearer <token>`.
- Profile and account-management operations use the authenticated account ID. Administrators can manage other users; ordinary users cannot choose another user's ID.
- Translation history is always scoped to the authenticated user; the client-supplied `userid` query/body value is not trusted.
- Password-reset codes are generated and validated by the backend, stored as hashes, expire after 10 minutes, and are single-use.
- PDF uploads are limited to 10 MB and extracted text to 20,000 characters; image uploads are limited to 5 MB.
- Login, registration and password-reset endpoints have basic in-process rate limits. For a multi-instance production deployment, replace the in-memory limiter with a shared store such as Redis.
- These changes improve the security baseline but do not replace a full production security audit, HTTPS deployment, monitoring, backups, and secure secret management.
