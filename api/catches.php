<?php

require_once __DIR__ . "/../src/Database.php";
require_once __DIR__ . "/../src/auth.php";
require_once __DIR__ . "/../src/CatchModel.php";


header("Content-Type: application/json");

function fail(int $code, string $message): void
{
    http_response_code($code);
    echo json_encode(["error" => $message]);
    exit;
}

function numberOrNull($value, float $max, string $label): ?float
{
    if($value === null || trim((string)$value) === "") {
        return null;
    }
    if(!is_numeric($value)) {
        fail(400, "$label must be a number.");
    }
    $n = (float)$value;
    if($n <= 0 || $n > $max) {
        fail(400, "$label must be more than 0 and at most $max.");
    }
    return $n;
}

function textOrNull($value, int $maxLength): ?string
{
    $text = trim((string)($value ?? ""));
    return $text === "" ? null : mb_substr($text, 0, $maxLength);
}

$userId = requireLogin();
$model = new CatchModel(Database::getInstance()->getConnection());
$method = $_SERVER["REQUEST_METHOD"];

try {
    if($method === "GET") {
        echo json_encode($model->findByUser($userId));
        exit;
    }

    if($method !== "POST") {
        fail(405, "Method not allowed.");
    }

    // delete
    if(($_POST["action"] ?? "") === "delete") {
        $id = (int)($_POST["catch_id"] ?? 0);
        $deleted = $model->delete($id, $userId);
        if($deleted === null) {
            fail(404, "Catch not found.");
        }
        if(!empty($deleted["photo_path"])) {
            @unlink(__DIR__ . "/../" . $deleted["photo_path"]);
        }
        echo json_encode(["deleted" => $id]);
        exit;
    }

    // save a catch
    $speciesId = (int)($_POST["species_id"] ?? 0);
    if($speciesId <= 0) {
        fail(400, "Choose a species.");
    }

    $caughtOn = trim($$_POST["caught_on"] ?? "");
    if($caughtOn === "") {
        fail(400, "Choose a date.");
    }
    $length = numberOrNull($_POST["length_in"] ?? null, 200, "Length");
    $weight = numberOrNull($_POST["weight_lb"] ?? null, 999, "Weight");
    if($length === null && $weight === null) {
        fail(400, "Enter a length or a weight.");
    }

    // optional photo
    $photoPath = null;
    $hasFile = isset($_FILES["photo"]) && $_FILES["photo"]["error"] !== UPLOAD_ERR_NO_FILE;
    if($hasFile) {
        $file = $_FILES["photo"];
        if($file["error"] !== UPLOAD_ERR_OK) {
            fail(400, "Photo must be under 5 MB.");
        }

        // checks the real file contents
        $types = ["image/jpeg" => "jpg", "image/png" => "png"];
        $mime = mime_content_type($file["tmp_name"]);
        if(!isset($types[$mime])) {
            fail(400, "Photo must be a JPG or PNG");
        }

        $dir = __DIR__ . "/../uploads";
        if(!is_dir($dir)) {
            mkdir($dir, 0755, true);
        }
        $name = bin2hex(random_bytes(12)) . "." . $types[$mime];
        if(!move_uploaded_file($file["tmp_name"], $dir . "/" . $name)) {
            fail(500, "Couldn't store the photo.");
        }
        $photoPath = "uploads/" . $name;
    }

    try {
        $newId = $model->create($userId, [
            "species_id" => $speciesId,
            "length_in" => $length,
            "weight_lb" => $weight,
            "bait" => textOrNull($_POST["bait"] ?? null, 100),
            "location" => textOrNull($_POST["location"] ?? null, 150),
            "caught_on" => $caughtOn,
            "photo_path" => $photoPath,
        ]);
    } catch(PDOException $e) {
        if($photoPath) {
            @unlink(__DIR__ . "/../" . $photoPath);
        }
        throw $e;
    }

    http_response_code(201);
    echo json_encode(["catch_id" => $newId, "photo_path" => $photoPath]);
} catch(PDOException $e) {
    error_log($e->getMessage());
    if(($e->errorInfo[1] ?? 0) === 1452) {
        fail(400, "Unknown species.");
    }
    fail(500, "Database error.");
} catch (Throwable $e) {
    error_log($e->getMessage());
    fail(500, "Server error.");
}