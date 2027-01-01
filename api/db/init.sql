CREATE TABLE IF NOT EXISTS user (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  name            VARCHAR(255) NOT NULL,
  forename        VARCHAR(255) NOT NULL,
  email           VARCHAR(255) NOT NULL UNIQUE,
  password        VARCHAR(255) NOT NULL,
  isadmin         BOOLEAN NOT NULL DEFAULT false,
  status          BOOLEAN NOT NULL DEFAULT true,
  creationDate    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS server (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  serverName      VARCHAR(63) NOT NULL,
  serverSize      INT NOT NULL,
  serverIP        VARCHAR(45) DEFAULT NULL,
  state           ENUM('creating', 'ready', 'deleting', 'error') NOT NULL DEFAULT 'creating',
  user_id         INT NOT NULL,
  FOREIGN KEY (user_id) REFERENCES user(id)
);
