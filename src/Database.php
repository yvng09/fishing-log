<?php
class Database {
    private static $instance = null; //the one shared object
    private $pdo; //connection

    private function __construct() { //private: blocks new Database()
        $cfg = require __DIR__ . '/../config/db.php';
        $dsn = "mysql:host={$cfg['host']};dbname={$cfg['name']};charset=utf8mb4";
        $this->pdo = new PDO($dsn, $cfg['user'], $cfg['pass'], [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ]);
    }

    public static function getInstance() {
        if (self::$instance === null) {
            self::$instance = new Database(); //created only the first time
        }
        return self::$instance;
    }

    public function getConnection() {
        return $this->pdo;
    }
}