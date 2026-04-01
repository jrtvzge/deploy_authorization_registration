const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

let db;

const connection = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "301106"
});

connection.query("CREATE DATABASE IF NOT EXISTS deploy_authorization_registration", (err) => {
  if (err) throw err;
  console.log("Database ready");

  db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "301106",
    database: "deploy_authorization_registration"
  });

  db.query(`
    CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      username VARCHAR(255),
      password VARCHAR(255)
    )
  `, (err) => {
    if (err) throw err;
    console.log("Table ready");
  });
});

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

    // 🔥 ВОТ ГЛАВНОЕ ИСПРАВЛЕНИЕ
    window.onload = function() {
      loadUsers();
    }
    </script>
  `);
});

app.post("/register", (req, res) => {
  if (!db) return res.send("DB not ready");

  const { username, password } = req.body;

  db.query(
    "INSERT INTO users (username, password) VALUES (?, ?)",
    [username, password],
    (err) => {
      if (err) {
        console.log(err);
        return res.send(err);
      }
      res.send({ ok: true });
    }
  );
});

app.post("/login", (req, res) => {
  if (!db) return res.send("DB not ready");

  const { username, password } = req.body;

  db.query(
    "SELECT * FROM users WHERE username=? AND password=?",
    [username, password],
    (err, result) => {
      if (err) return res.send(err);

      if (result.length > 0) {
        res.send({ success: true });
      } else {
        res.send({ success: false });
      }
    }
  );
});

app.get("/users", (req, res) => {
  if (!db) return res.send("DB not ready");

  db.query("SELECT * FROM users", (err, result) => {
    if (err) return res.send(err);
    res.send(result);
  });
});

app.listen(process.env.PORT || 3000, () => {
  console.log("http://localhost:3000");
});