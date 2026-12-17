<?php

class CatchModel
{
    private PDO $db;

    public function __construct(PDO $db)
    {
        $this->db = $db;
    }

    // Saves catches for a user.
    public function create(int $userId, array $c): int
    {
        $stmt = $this->db->prepare(
            "INSERT INTO catches (user_id, species_id, length_in, weight_lb, bait, location, caught_on, photo_path)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
        );
        $stmt->execute([
            $userId,
            $c["species_id"],
            $c["length_in"], //added
            $c["weight_lb"],
            $c["bait"],
            $c["location"],
            $c["caught_on"],
            $c["photo_path"],
        ]);
        return(int)$this->db->lastInsertId();
    }

    // All of one user's catches
    public function findByUser(int $userId): array
    {
        $stmt = $this->db->prepare(
            "SELECT c.catch_id, c.species_id, s.species_name, c.length_in, c.weight_lb, c.bait, c.location, c.caught_on, c.photo_path
            FROM catches c
            JOIN species s ON s.species_id = c.species_id
            WHERE c.user_id = ?
            ORDER BY c.caught_on DESC, c.catch_id DESC"
        );
        $stmt->execute([$userId]);
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    // Deletes a catch only if it belongs to this user
    public function delete(int $id, int $userId): ?array
    {
        $find = $this->db->prepare("SELECT photo_path FROM catches WHERE catch_id = ? AND user_id = ?");
        $find->execute([$id, $userId]);
        $row = $find->fetch(PDO::FETCH_ASSOC);
        if(!$row) {
            return null;
        }
        $del = $this->db->prepare("DELETE FROM catches WHERE catch_id = ? AND user_id = ?");
        $del->execute([$id, $userId]);
        return $row;
    }
}