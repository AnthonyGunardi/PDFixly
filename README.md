# PDFixly - Collaborative PDF Editor & Manager

PDFixly is a modern, full-stack web application designed for managing, editing, and collaborating on PDF documents. It features a sleek user interface with a dark mode, robust document management capabilities, and an integrated PDF editor with OCR support.

## 🚀 Features

### 🖥️ Frontend (Client)
*   **Modern UI/UX**: Built with React (Vite) and Tailwind CSS v4, featuring a responsive design and smooth transitions.
*   **Dark Mode**: Fully integrated dark/light theme toggled via the dashboard or editor.
*   **Dashboard**:
    *   Drag-and-drop file uploads.
    *   Real-time storage usage statistics.
    *   Recent document management (View, Edit, Delete).
*   **PDF Editor**:
    *   View PDFs directly in the browser using `pdf.js`.
    *   **Text Editing**: Overlay text with customizable fonts (Helvetica, Times, Courier), sizes, colors, and styles (Bold/Italic).
    *   **Whiteout**: Redact or hide parts of the document.
    *   **OCR Integration**: Extract text from scanned PDFs using `tesseract.js`.
    *   **AI Font Detection**: Analyze document typography using Google Gemini.
    *   **Custom Fonts**: Upload and use your own font files (TTF, OTF, WOFF).
*   **Team Management**:
    *   **Collaboration**: View and manage team members within your tenant.
    *   **Onboarding**: Add new users via email and generate temporary passwords.
    *   **Search**: Real-time filtering to find team members quickly.
*   **Super Admin Dashboard**:
    *   **Access**: Navigate manually to `/admin` (requires admin privileges).
    *   **System Overview**: View total tenants, users, and storage usage.
    *   **Tenant Control**: Suspend or activate tenant accounts.

### ⚙️ Backend (Server)
*   **REST API**: Built with Node.js and Express.
*   **Database**: MySQL with Sequelize ORM for data persistence.
*   **File Processing**:
    *   Secure file uploads.
    *   PDF manipulation using `pdf-lib` to apply edits and burn them into the downloaded file.
    *   Storage quota management.
*   **Authentication**: JWT-based user authentication (implied).

## 🛠️ Tech Stack

**Frontend:**
*   React 19
*   TypeScript
*   Vite
*   Tailwind CSS v4 (Class-based Dark Mode)
*   Redux Toolkit (State Management)
*   React Router DOM
*   Lucide React (Icons)

**Backend:**
*   Node.js
*   Express.js
*   Sequelize (ORM)
*   MySQL (Database)
*   pdf-lib (PDF Generation)
*   Google Generative AI (Gemini)

## 📦 Installation & Setup

### Prerequisites
*   Node.js (v18+)
*   MySQL Server

### 1. Clone the Repository
```bash
git clone https://github.com/your-username/pdfixly.git
cd PDFixly
```

### 2. Backend Setup
Navigate to the server directory and install dependencies:
```bash
cd server
npm install
```

**Database Configuration:**
Ensure your MySQL server is running and create a database (e.g., `pdfixly_dev`). Update your config or environment variables accordingly.

Run Migrations:
```bash
npx sequelize-cli db:migrate
```

Start the Server:
```bash
npm run dev
# Server runs on http://localhost:3000 by default
```

### 3. Frontend Setup
Open a new terminal, navigate to the client directory, and install dependencies:
```bash
cd client
npm install
```

Start the Development Server:
```bash
npm run dev
# Client runs on http://localhost:5173 by default
```

## 🔑 Environment Variables

### Server (`server/.env` - Example)
```env
PORT=3000
DB_USERNAME=root
DB_PASSWORD=password
DB_NAME=pdfixly_dev
DB_HOST=127.0.0.1
JWT_SECRET=your_super_secret_key
GEMINI_API_KEY=your_gemini_api_key

```

## 📝 Usage

1.  **Register/Login**: Access the application and log in.
    *   **Default Super Admin**:
        *   Email: `superadmin@mail.com`
        *   Password: `superadmin`
2.  **Dashboard**: Upload a PDF file using the drag-and-drop zone.
3.  **Edit**: Click "Edit" on a document to open the Editor.
4.  **Modify**:
    *   Use the **Text Tool** to add new text.
    *   Use the **Property Panel** to change font family (Helvetica, Courier, Times), size, and color.
    *   Use **OCR** to scan text from images.
    *   **Detect Fonts**: Use the spyglass icon to identify fonts with AI.
    *   **Manage Fonts**: Upload custom fonts via the "Type" menu and apply them to edits.
5.  **Export**: Click "Download PDF" to receive the modified file with all your edits applied.

## 🤝 Contributing

Contributions are welcome! Please fork the repository and submit a pull request for any improvements or bug fixes.
