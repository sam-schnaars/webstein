# Photographer Portfolio Website

A modern, elegant website template for photographers built with Vite React and Node.js, featuring beautiful serif typography.

## Features

- 🎨 Modern, elegant design with serif fonts (Playfair Display & Crimson Text)
- 📱 Fully responsive layout
- 🖼️ Gallery with category filtering
- 📝 Contact form with backend integration
- ⚡ Fast development with Vite
- 🎯 Clean, maintainable code structure

## Tech Stack

### Frontend
- React 18
- Vite
- React Router
- CSS3 with custom properties

### Backend
- Node.js
- Express
- CORS enabled

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn

### Installation

1. **Clone or navigate to the project directory**
   ```bash
   cd meliaaa
   ```

2. **Install frontend dependencies**
   ```bash
   cd frontend
   npm install
   ```

3. **Install backend dependencies**
   ```bash
   cd ../backend
   npm install
   ```

4. **Set up environment variables (optional)**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` if you want to change the port (default is 5000)

### Running the Application

1. **Start the backend server**
   ```bash
   cd backend
   npm run dev
   ```
   The backend will run on `http://localhost:5000`

2. **Start the frontend development server** (in a new terminal)
   ```bash
   cd frontend
   npm run dev
   ```
   The frontend will run on `http://localhost:3000`

3. **Open your browser**
   Navigate to `http://localhost:3000` to see the website

## Project Structure

```
meliaaa/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   └── Navbar.css
│   │   ├── pages/
│   │   │   ├── Home.jsx
│   │   │   ├── Home.css
│   │   │   ├── Gallery.jsx
│   │   │   ├── Gallery.css
│   │   │   ├── About.jsx
│   │   │   ├── About.css
│   │   │   ├── Contact.jsx
│   │   │   └── Contact.css
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── backend/
│   ├── server.js
│   ├── package.json
│   └── .env.example
└── README.md
```

## Customization

### Adding Your Own Images

Replace the placeholder divs in the gallery and featured sections with actual image elements:

```jsx
<img src="/path/to/your/image.jpg" alt="Description" />
```

### Changing Colors

Edit the CSS variables in `frontend/src/index.css`:

```css
:root {
  --primary-color: #2c2c2c;
  --secondary-color: #f5f5f5;
  --accent-color: #d4af37;
  --text-light: #666;
  --text-dark: #1a1a1a;
}
```

### Modifying Content

- Update text content in the respective page components
- Modify the navigation items in `Navbar.jsx`
- Adjust gallery categories in `Gallery.jsx`

## Building for Production

### Frontend
```bash
cd frontend
npm run build
```
The built files will be in `frontend/dist/`

### Backend
```bash
cd backend
npm start
```

## Contact Form

The contact form is connected to the backend API. To fully implement email functionality, you can:

1. Install Nodemailer: `npm install nodemailer`
2. Add email configuration to `.env`
3. Update the `/api/contact` route in `backend/server.js`

## License

This template is free to use and modify for your projects.

## Support

For issues or questions, please check the code comments or modify as needed for your specific requirements.

