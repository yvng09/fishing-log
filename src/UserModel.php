<?php
require_once __DIR__ . '/Database.php';

class UserModel {
    private $db;

    //one shared connection
    public function __construct() {
        $this->db = Database::getInstance()->getConnection();
    }

    //register new user and returns new user_id
    public function create($username, $email, $password) {
        $hash = password_hash($password, PASSWORD_DEFAULT); //scrambles pw, never stores real pw
        $stmt = $this->db->prepare(
            "INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)" //values treated as plain text, prevents sql injections
        );
        $stmt->execute([$username, $email, $hash]);
        return $this->db->lastInsertId();
    }

    //find user by username and return row
    public function findByUsername($username) {
        $stmt = $this->db->prepare("SELECT * FROM users WHERE username = ?");
        $stmt->execute([$username]);
        return $stmt->fetch();
    }
}
