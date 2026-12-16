# Fishing Log

A web app for anglers to log their catches, track which species they've caught, and see their personal bests.

# CS 355 Software Engineering I, Team: Yu Vang & Yuepheng Yang

# Tech stack
Frontend: HTML, CSS, JavaScript
Backend: PHP
Database: MySQL (MariaDB via XAMPP)

# Setup
-Install XAMPP and start Apache and MySQL in the XAMPP Control Panel.
-Clone this repo into C:\xampp\htdocs\fishing-log.
-Open phpMyAdmin (http://localhost/phpmyadmin) → Import:
-sql/schema.sql (creates the database and tables)
-sql/seed.sql (adds the fish species)
-Copy config/db.example.php to config/db.php and enter your MySQL username and password. XAMPP's default is user root with an -empty password. config/db.php is ignored by Git, so your settings stay on your machine.
-Run

Open http://localhost/fishing-log/Login.html in your browser.

# Project structure
config/     database settings (db.example.php is the template)
src/        PHP classes (Database singleton, models)
sql/        schema.sql and seed.sql
*.html      pages
*.js        frontend logic
*.css       styles
Database

Four tables: users, species, catches, personal_bests. See sql/schema.sql for columns and keys.