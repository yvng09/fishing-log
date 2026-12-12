CREATE DATABASE fishing_log

CREATE TABLE users (
    user_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    username VARCHAR(50) NOT NULL,
    email VARCHAR(100) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
);

CREATE TABLE species (
    speciies_id INT AUTO_INCREMENT PRIMARY KEY,
    species_name VARCHAR(100) NOT NULL UNIQUE,
    image_path VARCHAR(255)
);

CREATE TABLE catches (
    catch_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    species_id INT NOT NULL,
    length_in DECIMAL(5,2) NOT NULL,
    weight_lb DECIMAL(5,2),
    bait VARCHAR(100),
    location VARCHAR(150),
    caught_on DATE NOT NULL,
    photo_path VARCHAR(255) NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (species_id) REFERENCES species
);

CREATE TABLE personal_bests(
    user_id INT NOT NULL,
    species_id INT NOT NULL,
    catch_id INT NOT NULL UNIQUE,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, species_id),
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE.
    FOREIGN KEY (species_id) REFERENCES species(species_id),
    FOREIGN KEY (species_id) REFERENCES catches(catch_id) ON DELETE CASCADE
);
