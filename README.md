# A -> අ Ceylon Translate 🇱🇰

A full-stack English–Sinhala translation application built with React, Node.js, Express.js, and MongoDB. Ceylon Translate provides text translation, image-to-text translation (OCR), PDF translation, text-to-speech, and translation history.

## Features

- **User Authentication:** User registration, login, password hashing, and JWT-based authentication.
- **English–Sinhala Translation:** Translate text between English and Sinhala using Google Cloud Translation.
- **Image-to-Text Translation (OCR):** Extract text from uploaded images and translate it.
- **PDF Translation:** Extract and translate text from PDF documents.
- **Text-to-Speech:** Convert text into speech using Google Cloud Text-to-Speech.
- **Translation History:** Save and view previous translations.
- **User Management:** Administrator functions for managing users.
- **Password Reset:** Email verification-code workflow using Gmail.

## Watch the Demo Video
The demo video is available in the `media` folder of this repository.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React.js 18 |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Translation | Google Cloud Translation API |
| Text-to-Speech | Google Cloud Text-to-Speech |
| OCR | Tesseract.js |
| PDF Processing | pdf-parse, PDF libraries |
| Authentication | JWT, bcryptjs |
| Email | Nodemailer, Gmail SMTP |
| Styling | CSS, Bootstrap |

## Requirements

Before running the application, install the following:

- Windows 10 or Windows 11
- Node.js 26 LTS and npm
- MongoDB Community Server
- MongoDB Compass
- Visual Studio Code (recommended)
- A Google account for Google Cloud services
- A Gmail account for password-reset emails

The application uses the following local addresses:

| Service | Address |
|---|---|
| Frontend | http://localhost:3000 |
| Backend | http://localhost:3017 |
| MongoDB | mongodb://127.0.0.1:27017 |

---

# Installation and Setup Guide

## 1. Install Node.js and npm

Node.js is required to run the backend, while npm is used to install the project dependencies.

### Step 1: Download Node.js

1. Open the official Node.js website: https://nodejs.org/en/download
2. Select **Node.js 26 LTS**.
3. Select **Windows**.
4. Download the **Windows Installer (.msi)** for your computer architecture (usually x64).

### Step 2: Install Node.js

1. Open the downloaded `.msi` installer.
2. Click **Next**.
3. Accept the licence agreement.
4. Click **Next**.
5. Keep the default installation location.
6. On the Custom Setup page, keep the following options enabled:

   - Node.js runtime
   - Corepack Manager
   - npm package manager
   - Online documentation shortcuts
   - Add to PATH

7. Keep the default settings and click **Next**.
8. If the installer displays the option to install additional tools for native modules, you can leave it unchecked for this project.
9. Click **Install**.
10. Wait until the installation finishes and click **Finish**.

### Step 3: Verify the installation

1. Open Command Prompt or PowerShell.
2. Run:

```powershell
node --version
```

3. Check the npm installation:

```powershell
npm --version
```

You should see the installed Node.js version and an npm version number.

If Windows does not recognise `node` or `npm`, close and reopen the terminal.

Official website: https://nodejs.org/en/download

---

## 2. Install and Set Up MongoDB

MongoDB is the database used to store user accounts and translation history.

### Part 1: Install MongoDB Community Server

1. Open the official MongoDB Community Server download page:

   https://www.mongodb.com/try/download/community

2. Select the following options:

   | Option | Selection |
   |---|---|
   | Version | Current stable version |
   | Platform | Windows |
   | Package | MSI |

3. Click **Download**.
4. Open the downloaded `.msi` installer.
5. Click **Next**.
6. Accept the licence agreement.
7. Select **Complete** installation.
8. On the Service Configuration page, use these settings:

   - **Install MongoD as a Service:** Tick (✓)
   - **Run service as Network Service user:** Tick (✓), keep the default.
   - **Service Name:** Keep `MongoDB`.
   - **Data Directory:** Keep the default.
   - **Log Directory:** Keep the default.

9. On the MongoDB Compass installation option, keep **Install MongoDB Compass** ticked (✓), if displayed.
10. Click **Next** and then **Install**.
11. Wait until the installation finishes.
12. Click **Finish**.

**Important:** Installing MongoDB as a Windows service allows it to start automatically with Windows. You do not need to start the database manually every time.

### Part 2: Open MongoDB Compass and Connect

MongoDB Compass provides a graphical interface to view and manage your database.

1. Open **MongoDB Compass** from the Windows Start menu.
2. On the connection screen, find the connection string field.
3. Enter the following address:

```text
mongodb://127.0.0.1:27017
```

4. Click **Connect**.
5. If the connection is successful, MongoDB Compass will display the available databases.

### Part 3: Check Whether MongoDB Is Running

1. Open PowerShell.
2. Execute:

```powershell
Get-Service MongoDB
```

3. Check the status.

   - `Running` means MongoDB is working.
   - `Stopped` means MongoDB is not currently running.

4. If it is stopped, execute:

```powershell
net start MongoDB
```

5. Open MongoDB Compass again and connect.

### Part 4: Connect the Project to MongoDB

Now configure the Ceylon Translate backend to use your local MongoDB installation.

1. Open **Visual Studio Code**.
2. Select **File → Open Folder**.
3. Open your `ceylon-translate` project folder.
4. Expand the `backend` folder.
5. Find the `.env.example` file.
6. Copy `.env.example` and paste it into the same folder.
7. Rename the copied file to:

```text
.env
```

8. Open `backend/.env` in VS Code.
9. Find the line starting with `MONGO_URL`.
10. Replace the complete line with:

```dotenv
MONGO_URL=mongodb://127.0.0.1:27017/ceylontranslate
```

11. Save the file using **Ctrl + S**.

**Important:** Make sure the filename is `.env`, not `.env.txt`.

The `ceylontranslate` part is the database name. MongoDB will create the database automatically when the application first saves data.

---

## 3. Create the Google Cloud Project and Credentials

Google Cloud services are used for text translation and text-to-speech.

The application requires:

- Google Cloud Translation API
- Google Cloud Text-to-Speech API

### Part 1: Create a Google Cloud Project

1. Open https://console.cloud.google.com/
2. Sign in using your Google account.
3. Click the project selector at the top.
4. Select **New Project**.
5. Enter a project name, such as `Ceylon-Translate`.
6. Click **Create**.
7. Select the newly created project.

### Part 2: Enable Billing

1. Open **Billing** in Google Cloud Console.
2. Link a billing account to your project.
3. Add a payment method if required.
4. Confirm that the correct project is linked.

Google Cloud services may require an active billing account. Always monitor your usage and costs.

### Part 3: Enable Required APIs

1. Open **APIs & Services → Library**.
2. Search for **Cloud Translation API**.
3. Open it and click **Enable**.
4. Return to the API Library.
5. Search for **Cloud Text-to-Speech API**.
6. Open it and click **Enable**.

### Part 4: Create a Service Account

1. Open **IAM & Admin → Service Accounts**.
2. Click **Create Service Account**.
3. Enter a name, such as `ceylon-translate-backend`.
4. Add a description.
5. Click **Create and Continue**.
6. Assign the required permissions for the enabled Google Cloud APIs using the appropriate least-privilege roles.
7. Finish creating the service account.

### Part 5: Download the Service Account JSON Key

1. Open the service account you created.
2. Select the **Keys** tab.
3. Click **Add Key → Create new key**.
4. Select **JSON**.
5. Click **Create**.
6. Google will download a JSON credentials file.

**Important:** Keep this file private. Never upload it to GitHub or share it publicly.

### Part 6: Configure Google Cloud Credentials

1. Open the downloaded JSON file using a text editor.
2. Copy its complete JSON content.
3. Open your project's `backend/.env` file.
4. Find the `CREDENTIALS` line.
5. Replace the example credentials with your downloaded JSON values.
6. Store the JSON as a single line in the `.env` file.
7. Preserve the escaped `\n` characters inside the private key.

Example format:

```dotenv
CREDENTIALS={"type":"service_account","project_id":"YOUR_PROJECT_ID","private_key_id":"YOUR_KEY_ID","private_key":"-----BEGIN PRIVATE KEY-----\nYOUR_PRIVATE_KEY\n-----END PRIVATE KEY-----\n","client_email":"YOUR_SERVICE_ACCOUNT_EMAIL","client_id":"YOUR_CLIENT_ID","token_uri":"https://oauth2.googleapis.com/token"}
```

Replace all example values with the values from your own JSON file.

Official documentation:

- https://cloud.google.com/translate/docs/setup
- https://cloud.google.com/text-to-speech/docs

---

## 4. Configure Gmail for Verification Emails

The application uses Gmail SMTP through Nodemailer to send password-reset verification codes.

### Steps

1. Open your Google Account.
2. Enable **2-Step Verification**.
3. Open https://myaccount.google.com/security
4. Find **App passwords**.
5. Create an app password for this application.
6. Copy the generated app password.
7. Open `backend/.env` in VS Code.
8. Find the following lines:

```dotenv
MAIL_USER=YOUR_GMAIL_ADDRESS
MAIL_PASS=YOUR_GMAIL_APP_PASSWORD
```

9. Replace them with your Gmail address and generated app password.

Example:

```dotenv
MAIL_USER=your-email@gmail.com
MAIL_PASS=your-gmail-app-password
```

**Important:** Do not use your normal Gmail password. Use the generated App Password.

If the App Password option is unavailable, check your Google Account's eligibility and security settings.

---

## 5. Configure the Backend Environment File

After completing the MongoDB, Google Cloud, and Gmail configurations, check your `backend/.env` file.

Your configuration should follow this structure:

```dotenv
PORT=3017

FRONTEND_ORIGIN=http://localhost:3000,http://localhost:3001

MONGO_URL=mongodb://127.0.0.1:27017/ceylontranslate

JWT_SECRET=REPLACE_WITH_A_RANDOM_SECRET_AT_LEAST_32_CHARACTERS_LONG

CREDENTIALS={"type":"service_account","project_id":"YOUR_PROJECT_ID","private_key_id":"YOUR_KEY_ID","private_key":"-----BEGIN PRIVATE KEY-----\nYOUR_PRIVATE_KEY\n-----END PRIVATE KEY-----\n","client_email":"YOUR_SERVICE_ACCOUNT_EMAIL","client_id":"YOUR_CLIENT_ID","token_uri":"https://oauth2.googleapis.com/token"}

MAIL_USER=your-email@gmail.com

MAIL_PASS=your-gmail-app-password
```

Replace all example values with your actual credentials.

### Generate a JWT Secret

The backend requires a JWT secret containing at least 32 characters.

1. Open PowerShell.
2. Execute:

```powershell
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

3. Copy the generated output.
4. Paste it into `JWT_SECRET` in `backend/.env`.
5. Save the file.

**Security:** Never upload your `.env` file or private credentials to GitHub.

---

## 6. Install Project Dependencies

Before starting the application, install the dependencies for both the backend and frontend.

### Part 1: Open the Project in VS Code

1. Open Visual Studio Code.
2. Select **File → Open Folder**.
3. Select the main `ceylon-translate` folder.
4. Select **Terminal → New Terminal**.

### Part 2: Install Backend Dependencies

In the terminal, execute:

```powershell
cd backend
npm install
```

Wait until npm finishes installing all backend packages.

### Part 3: Install Frontend Dependencies

Open a second terminal in VS Code.

Execute:

```powershell
cd frontend
npm install
```

Wait until npm finishes installing all frontend packages.

**Note:** You only need to run `npm install` again when dependencies change or when you remove the `node_modules` folders.

---

## 7. Run the Application

Make sure MongoDB is running and your `backend/.env` file contains the correct configuration.

You need to run the backend and frontend in two separate terminals.

### Part 1: Start the Backend

1. Open a new terminal in VS Code.
2. Execute:

```powershell
cd backend
npm start
```

3. Wait for the backend to connect to MongoDB.

You should see a message similar to:

```text
MongoDB connected
Ceylon Translate backend listening on port 3017
```

4. Keep this terminal open.

### Part 2: Start the Frontend

1. Open another terminal in VS Code.
2. Execute:

```powershell
cd frontend
npm start
```

3. Wait until React starts the application.
4. Open your browser and visit:

http://localhost:3000

### Part 3: Test the Application

1. Open the application.
2. Select **Register**.
3. Create a new user account.
4. Log in using your account.
5. Test English–Sinhala text translation.
6. Test image-to-text translation.
7. Test PDF translation.
8. Test Text-to-Speech.
9. Check Translator History.
10. Test password reset after configuring Gmail.

Google Cloud features require valid credentials, enabled APIs, and appropriate billing configuration.

### Part 4: Create the First Administrator

There is no default administrator account.

1. Register a normal account through the application.
2. Open MongoDB Compass.
3. Connect to your local MongoDB server.
4. Open the `ceylontranslate` database.
5. Open the `users` collection.
6. Find your registered account.
7. Edit the `role` field from `user` to `admin`.
8. Save the document.
9. Log out and log in again.

You can now access the administrator functions.

Keep a separate normal user account for translation features.

### Stop the Application

To stop the backend and frontend:

1. Select the backend terminal.
2. Press `Ctrl + C`.
3. Select the frontend terminal.
4. Press `Ctrl + C`.

### Start the Application Again

Whenever you want to run the project again:

**Terminal 1 – Backend**

```powershell
cd backend
npm start
```

**Terminal 2 – Frontend**

```powershell
cd frontend
npm start
```

Keep both terminals open while using the application.

---

## 8. Create and Check the MongoDB Database

Ceylon Translate uses MongoDB, so you do not need to create SQL tables or execute SQL queries.

The application uses Mongoose to manage database operations.

### Part 1: Understand Automatic Database Creation

The MongoDB connection is configured in:

```text
backend/db/db.js
```

The application connects using:

```javascript
mongoose.connect(process.env.MONGO_URL)
```

The database name is:

```text
ceylontranslate
```

MongoDB automatically creates the database and collections when the application first saves data.

### Part 2: Check the Database Using MongoDB Compass

1. Open MongoDB Compass.
2. Connect using:

```text
mongodb://127.0.0.1:27017
```

3. Click **Connect**.
4. Find the `ceylontranslate` database.
5. Open it.
6. Check the available collections.

To create some initial data, register an account or perform a translation using the application.

Click **Refresh** in Compass if the database does not appear immediately.

### Part 3: Check Using MongoDB Shell (Optional)

Open PowerShell and execute:

```powershell
mongosh "mongodb://127.0.0.1:27017"
```

Select the application database:

```javascript
use ceylontranslate
```

Display the available collections:

```javascript
show collections
```

Count registered users:

```javascript
db.users.countDocuments()
```

The exact collection names can be checked using `show collections`.

---

## 9. Google Cloud Costs and Budget Control

Google Cloud services use usage-based billing.

The costs depend on the amount of text translated, the selected voice, and the number of requests.

Before using the application with real users, check the official pricing pages:

- Translation: https://cloud.google.com/translate/pricing
- Text-to-Speech: https://cloud.google.com/text-to-speech/pricing

### Set a Google Cloud Budget

1. Open Google Cloud Console.
2. Select **Billing**.
3. Open **Budgets & alerts**.
4. Click **Create Budget**.
5. Select your billing account and project.
6. Set a monthly budget.
7. Configure alerts at 50%, 80%, and 100%.
8. Save the budget.
9. Check your billing reports regularly.

**Important:** A budget alert does not automatically stop API usage or prevent charges.

---

## 10. Troubleshooting

### Node.js or npm Is Not Recognised

- Check whether Node.js is installed.
- Confirm that Add to PATH was enabled.
- Restart VS Code or PowerShell.
- Check using `node --version` and `npm --version`.

### MongoDB Connection Error

- Check whether the MongoDB service is running.
- Confirm the `MONGO_URL` value in `backend/.env`.
- Check that MongoDB Compass can connect to the local server.
- Restart the MongoDB service if necessary.

### npm install Fails

- Check your internet connection.
- Make sure you are inside the correct folder.
- Check your Node.js version.
- Read the error message in the terminal.

### Google Cloud Credentials Error

- Check the `CREDENTIALS` JSON in `backend/.env`.
- Ensure the JSON is valid and stored on one line.
- Check that both required APIs are enabled.
- Confirm that billing is configured.

### Translation or Text-to-Speech Does Not Work

- Check that the backend is running.
- Check the backend terminal for errors.
- Verify your Google Cloud credentials.
- Confirm API availability, billing, and quotas.

### Verification Email Is Not Received

- Check `MAIL_USER` and `MAIL_PASS`.
- Make sure you are using a Gmail App Password.
- Check the Spam/Junk folder.
- Check the backend terminal for email errors.

### Frontend Cannot Connect to Backend

- Check whether the backend is running on port `3017`.
- Confirm the frontend API URLs point to `http://localhost:3017`.
- Check browser Developer Tools → Console and Network.

### Backend Exits Because of JWT_SECRET

- Open `backend/.env`.
- Check that `JWT_SECRET` is configured.
- Make sure it contains at least 32 characters.

### Backend Compatibility with Node.js 26

The backend includes a compatibility workaround for `SlowBuffer`, which is relevant to newer Node.js versions.

If you encounter dependency-related errors, check the package compatibility and consider testing with Node.js 22 LTS or Node.js 24 LTS as alternatives.

---

## 11. Publish to GitHub

1. Create a GitHub repository.
2. Clone the repository or open your local project using GitHub Desktop.
3. Check the `.gitignore` file.
4. Ensure that `backend/.env` is excluded.
5. Commit your project files.
6. Push the changes to GitHub.

The project includes a `.gitignore` file to exclude sensitive files and unnecessary dependencies.

**Never upload:**

- `backend/.env`
- Google Cloud service-account JSON keys
- Gmail App Passwords
- Private keys
- Database passwords

If a secret is accidentally uploaded, revoke or rotate it immediately.

---

## Security Notes

- Passwords are hashed using bcryptjs.
- Authentication uses JWT tokens.
- Public registration creates standard user accounts.
- Administrator registration requires an authenticated administrator.
- Protected API operations use authentication middleware.
- Translation history is scoped to the authenticated user.
- Password-reset codes are hashed, expire, and are single-use.
- File uploads have size restrictions.
- API endpoints have basic rate limiting.

These security measures provide a baseline but do not replace a full production security audit.

## Official Documentation

- Node.js: https://nodejs.org/en/download
- MongoDB Community Server: https://www.mongodb.com/try/download/community
- MongoDB Compass: https://www.mongodb.com/products/tools/compass
- MongoDB Documentation: https://www.mongodb.com/docs/
- Google Cloud Translation: https://cloud.google.com/translate/docs
- Google Cloud Text-to-Speech: https://cloud.google.com/text-to-speech/docs

---

**Ceylon Translate** — Breaking Language Barriers with Technology. 🇱🇰
