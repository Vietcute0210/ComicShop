const express = require('express');
const cookieParser = require('cookie-parser');
const session = require('express-session');

const app = express();
const port = 3000;

app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(session({
    secret: 'secret-key-minishop',
    resave: false,
    saveUninitialized: true,
    cookie: { secure: false } // Set to true if using HTTPS
}));

// Utility function for HTML layout
const getLayout = (title, content, theme = 'light') => `
<!DOCTYPE html>
<html>
<head>
    <title>${title}</title>
    <style>
        body { 
            background-color: ${theme === 'dark' ? '#1a1a1a' : '#ffffff'}; 
            color: ${theme === 'dark' ? '#f0f0f0' : '#333333'}; 
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            margin: 0; padding: 40px; transition: all 0.3s;
        }
        .container { max-width: 600px; margin: auto; border: 1px solid #ccc; padding: 20px; border-radius: 8px; }
        .nav { margin-bottom: 20px; padding-bottom: 10px; border-bottom: 1px dashed #ccc; }
        .nav a { margin-right: 15px; color: skyblue; text-decoration: none; }
        input, button { padding: 8px; margin-top: 5px; }
        button { cursor: pointer; background: #007bff; color: white; border: none; border-radius: 4px; }
    </style>
</head>
<body>
    <div class="container">
        <div class="nav">
            <a href="/">Trang chủ</a>
            <a href="/profile">Cá nhân</a>
            ${theme === 'light' ? '<a href="/set-theme/dark">🌙 Chế độ tối</a>' : '<a href="/set-theme/light">☀️ Chế độ sáng</a>'}
        </div>
        ${content}
    </div>
</body>
</html>`;

// 1. Home Page
app.get('/', (req, res) => {
    const theme = req.cookies.theme || 'light';
    const userMsg = req.session.username ? `Xin chào, <b>${req.session.username}</b>` : "Bạn chưa đăng nhập";
    const content = `
        <h1>Mini Profile App</h1>
        <p>${userMsg}</p>
        ${!req.session.username ? '<p><a href="/login"><button>Đăng nhập ngay</button></a></p>' : '<p><a href="/logout">Thoát</a></p>'}
        <hr>
        <h3>Sản phẩm (Stub)</h3>
        <ul>
            <li>One Piece Vol 107 - 39.000đ <button onclick="alert('Đã thêm vào giỏ!')">Thêm</button></li>
            <li>Doraemon Vol 1 - 25.000đ <button onclick="alert('Đã thêm vào giỏ!')">Thêm</button></li>
        </ul>
    `;
    res.send(getLayout("Trang chủ", content, theme));
});

// 2. Set Theme
app.get('/set-theme/:theme', (req, res) => {
    const theme = req.params.theme;
    if (theme === 'light' || theme === 'dark') {
        res.cookie('theme', theme, { maxAge: 10 * 60 * 1000 }); // 10 minutes
    }
    res.redirect('back');
});

// 3. Login
app.get('/login', (req, res) => {
    if (req.session.username) return res.redirect('/profile');
    const theme = req.cookies.theme || 'light';
    res.send(getLayout("Đăng nhập", `
        <h1>Đăng nhập</h1>
        <form action="/login" method="POST">
            <label>Username:</label><br>
            <input type="text" name="username" required autofocus><br><br>
            <button type="submit">Vào hệ thống</button>
        </form>
    `, theme));
});

app.post('/login', (req, res) => {
    req.session.username = req.body.username;
    req.session.loginTime = new Date().toLocaleString('vi-VN');
    req.session.profileCount = 0;
    res.redirect('/profile');
});

// 4. Profile
app.get('/profile', (req, res) => {
    if (!req.session.username) return res.redirect('/login');
    const theme = req.cookies.theme || 'light';
    req.session.profileCount++; // Bốn F5 tăng 1
    res.send(getLayout("Trang cá nhân", `
        <h1>Thông tin cá nhân</h1>
        <p>👤 <b>Username:</b> ${req.session.username}</p>
        <p>⏰ <b>Thời điểm đăng nhập:</b> ${req.session.loginTime}</p>
        <p>🔄 <b>Số lần truy cập trang này:</b> <span style="font-size: 20px; color: orange;">${req.session.profileCount}</span></p>
        <br>
        <a href="/logout"><button style="background:red">Đăng xuất</button></a>
    `, theme));
});

// 5. Logout
app.get('/logout', (req, res) => {
    req.session.destroy(() => {
        res.clearCookie('connect.sid');
        res.redirect('/login');
    });
});

app.listen(port, () => console.log(`App listening at http://localhost:${port}`));
