-- Create database and tables (MySQL)
CREATE DATABASE IF NOT EXISTS sams_db;
USE sams_db;

-- Sequelize will create tables automatically when syncing. This file is a reference.

-- Users
CREATE TABLE IF NOT EXISTS Users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  passwordHash VARCHAR(255) NOT NULL,
  role ENUM('student','admin') DEFAULT 'student',
  studentId VARCHAR(100),
  createdAt DATETIME,
  updatedAt DATETIME
);

-- Assignments
CREATE TABLE IF NOT EXISTS Assignments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  dueDate DATETIME,
  onedriveLink VARCHAR(511),
  target ENUM('all','groups') DEFAULT 'all',
  createdAt DATETIME,
  updatedAt DATETIME
);

-- Groups
CREATE TABLE IF NOT EXISTS Groups (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  ownerId INT,
  createdAt DATETIME,
  updatedAt DATETIME
);

-- GroupMembers
CREATE TABLE IF NOT EXISTS GroupMembers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  groupId INT NOT NULL,
  userId INT NOT NULL,
  role ENUM('member','owner') DEFAULT 'member',
  createdAt DATETIME,
  updatedAt DATETIME
);

-- SubmissionConfirmations
CREATE TABLE IF NOT EXISTS SubmissionConfirmations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  confirmedBy INT NOT NULL,
  step INT DEFAULT 0,
  status ENUM('pending','confirmed','rejected') DEFAULT 'pending',
  assignmentId INT,
  groupId INT,
  createdAt DATETIME,
  updatedAt DATETIME
);
