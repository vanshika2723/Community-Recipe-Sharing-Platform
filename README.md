
# 🍽️ RecipeShare – Community Recipe Sharing Platform

RecipeShare is a full-stack web application where food lovers can discover, share, manage, and explore delicious recipes. Users can add their own recipes, edit or delete them, like recipes, save favourites, and share comments with the community.

## ✨ Features

- 🏠 Modern and responsive homepage
- 🔍 Search recipes by title, category, or ingredients
- 🗂️ Filter recipes by category
- ➕ Add and publish new recipes
- ✏️ Edit existing recipes
- 🗑️ Delete community recipes
- ❤️ Add and remove favourite recipes
- 👍 Like recipes
- 💬 Add and view community comments
- 🥗 View ingredients and cooking instructions
- ☑️ Interactive ingredient checklist
- 📱 Responsive design for mobile, tablet, and desktop
- 💾 MongoDB database integration

## 🛠️ Tech Stack

### Frontend
- React.js
- Vite
- Tailwind CSS
- Lucide React
- Axios

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose

## 📁 Project Structure

```text
RecipeShare/
│
├── client/
│   ├── src/
│   │   ├── api/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── index.html
│
├── server/
│   ├── config/
│   │   └── db.js
│   ├── models/
│   │   └── Recipe.js
│   ├── routes/
│   │   └── recipeRoutes.js
│   ├── server.js
│   └── package.json
│
├── .gitignore
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### 2. Open the project folder

```bash
cd RecipeShare
```

### 3. Install frontend dependencies

```bash
cd client
npm install
```

### 4. Install backend dependencies

```bash
cd ../server
npm install
```

### 5. Configure environment variables

Create a `.env` file inside the server folder.

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
```

### 6. Start the backend

From the server folder:

```bash
npm run dev
```

### 7. Start the frontend

Open another terminal:

```bash
cd client
npm run dev
```

Open the local URL displayed by Vite in your browser.

## 🔗 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/recipes | Get all recipes |
| POST | /api/recipes | Add a recipe |
| PUT | /api/recipes/:id | Update a recipe |
| DELETE | /api/recipes/:id | Delete a recipe |
| PATCH | /api/recipes/:id/like | Like a recipe |
| POST | /api/recipes/:id/comments | Add a comment |

## 🎨 UI Design

RecipeShare features a clean food-inspired interface with:
- Warm orange and cream colour palette
- Recipe image cards
- Simple navigation
- Responsive layouts
- Interactive recipe details

## 🚀 Future Improvements

- User authentication and profiles
- Recipe ratings and reviews
- Advanced recipe filters
- Recipe image uploads
- Personalised recommendations

## 👩‍💻 Author

**Vanshika Khandelwal**

Full Stack Development

GitHub: [vanshika2723](https://github.com/vanshika2723)

---

Made with ❤️ for food lovers!
