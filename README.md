AI Cyber Defense Portal — Military Green theme (Privacy-safe device scan)
-----------------------------------------------------------------------

Quick start (backend + frontend):

1. Install MongoDB and Node.js (LTS).
2. In project root open two terminals.

Backend:
----------
cd backend
npm install
# create .env with MONGO_URI and JWT_SECRET, e.g.:
# MONGO_URI=mongodb://127.0.0.1:27017/ai_defense
# JWT_SECRET=change_this_to_a_secure_random_string
node index.js

Frontend:
----------
cd frontend
npm install
npm start

Default server: http://localhost:5000
Default client: http://localhost:3000

Login credentials for demo (create new accounts via Register page):
- Analyst account and Officer account can be created via Register form.

Privacy note: Scans are privacy-safe — they only use explicit system signals / user-confirmed inputs, no email or personal content is accessed.
