const express = require("express");
const { Pool } = require("pg");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

// 🔥 подключение к PostgreSQL (Render)
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false
  }
});

// ✅ создаём таблицу если нет
pool.query(`
  CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    username TEXT,
    password TEXT
  )
`).then(() => {
  console.log("✅ Table ready");
}).catch(err => console.log(err));

// 🌐 фронт прямо в сервере
app.get("/", (req, res) => {
  res.send(`
    <h2>Register</h2>
    <input id="rUser" placeholder="username">
    <input id="rPass" placeholder="password" type="password">
    <button onclick="register()">Register</button>

    <h2>Login</h2>
    <input id="lUser" placeholder="username">
    <input id="lPass" placeholder="password" type="password">
    <button onclick="login()">Login</button>

    <h2>Users</h2>
    <div id="users"></div>

    <script>
    function register(){
      const username = document.getElementById("rUser").value;
      const password = document.getElementById("rPass").value;

      fetch("/register",{
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify({ username, password })
      })
      .then(r=>r.json())
      .then(()=>{
        alert("registered");
        loadUsers();
      });
    }

    function login(){
      const username = document.getElementById("lUser").value;
      const password = document.getElementById("lPass").value;

      fetch("/login",{
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify({ username, password })
      })
      .then(r=>r.json())
      .then(d=>{
        if(d.success){
          loadUsers();
        }else{
          alert("wrong login");
        }
      });
    }

    function loadUsers(){
      fetch("/users")
      .then(r=>r.json())
      .then(data=>{
        document.getElementById("users").innerHTML = data.map(u =>
          "<p>"+u.username+" - "+u.password+"</p>"
        ).join("");
      });
    }

    window.onload = function() {
      loadUsers();
    }
    </script>
  `);
});

// ✅ регистрация
app.post("/register", async (req, res) => {
  const { username, password } = req.body;

  try {
    await pool.query(
      "INSERT INTO users (username, password) VALUES ($1, $2)",
      [username, password]
    );

    res.send({ ok: true });
  } catch (err) {
    console.log(err);
    res.status(500).send(err);
  }
});

// ✅ логин
app.post("/login", async (req, res) => {
  const { username, password } = req.body;

  try {
    const result = await pool.query(
      "SELECT * FROM users WHERE username=$1 AND password=$2",
      [username, password]
    );

    if (result.rows.length > 0) {
      res.send({ success: true });
    } else {
      res.send({ success: false });
    }
  } catch (err) {
    res.status(500).send(err);
  }
});

// ✅ список пользователей
app.get("/users", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM users");
    res.send(result.rows);
  } catch (err) {
    res.status(500).send(err);
  }
});

app.listen(process.env.PORT || 3000, () => {
  console.log("🚀 Server started");
});