CREATE DATABASE  IF NOT EXISTS `vacation_db` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;
USE `vacation_db`;
-- MySQL dump 10.13  Distrib 8.0.41, for Win64 (x86_64)
--
-- Host: localhost    Database: vacation_db
-- ------------------------------------------------------
-- Server version	8.0.41

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `likes`
--

DROP TABLE IF EXISTS `likes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `likes` (
  `user_id` varchar(36) NOT NULL,
  `vacation_id` int NOT NULL,
  PRIMARY KEY (`user_id`,`vacation_id`),
  KEY `vacation_id` (`vacation_id`),
  CONSTRAINT `likes_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `likes_ibfk_2` FOREIGN KEY (`vacation_id`) REFERENCES `vacations` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `likes`
--

LOCK TABLES `likes` WRITE;
/*!40000 ALTER TABLE `likes` DISABLE KEYS */;
INSERT INTO `likes` VALUES ('73a038c3-d44d-4ad4-9fda-c24b2001d4d2',2),('73a038c3-d44d-4ad4-9fda-c24b2001d4d2',5),('73a038c3-d44d-4ad4-9fda-c24b2001d4d2',10),('73a038c3-d44d-4ad4-9fda-c24b2001d4d2',12);
/*!40000 ALTER TABLE `likes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` varchar(36) NOT NULL,
  `first_name` varchar(50) NOT NULL,
  `last_name` varchar(50) NOT NULL,
  `email` varchar(100) NOT NULL,
  `password` text NOT NULL,
  `role` enum('user','admin') DEFAULT 'user',
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES ('3dae02c4-8b66-4b46-969e-0eb79d319d41','Ron','Weasley','user@example.com','$2b$10$7z0AEW5RpHyEJUlS7xQ3oeH0EjT/8wwMDNfLxwVv72WplkJMgPPvi','user'),('550e8400-e29b-41d4-a716-446655440000','admin','user','admin@user.com','AdminUser1RS','admin'),('73711211-2558-4aa4-b3e6-45ae5e4ea41a','User','Admin','User@admin.com','$2b$10$ags3VM8xRc1.ElwguyX1zu6XzcfD/IBoz0Q7uQEl8fEO3QkGsg9Na','admin'),('73a038c3-d44d-4ad4-9fda-c24b2001d4d2','RONEL','SHALEV','User@ronel.com','$2b$10$nZ/Dwx3Em.IrQA/bhAxUm.qyWQerWRhnLHTPZ9Ylj1X7uMnEhW/dW','user');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `vacations`
--

DROP TABLE IF EXISTS `vacations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `vacations` (
  `id` int NOT NULL AUTO_INCREMENT,
  `destination` varchar(100) NOT NULL,
  `description` text NOT NULL,
  `start_date` date NOT NULL,
  `end_date` date NOT NULL,
  `price` decimal(10,2) NOT NULL,
  `image_name` varchar(255) NOT NULL,
  `booking_url` varchar(500) DEFAULT NULL,
  `category` varchar(50) DEFAULT NULL,
  PRIMARY KEY (`id`),
  CONSTRAINT `chk_price` CHECK (((`price` >= 0) and (`price` <= 10000)))
) ENGINE=InnoDB AUTO_INCREMENT=14 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `vacations`
--

LOCK TABLES `vacations` WRITE;
/*!40000 ALTER TABLE `vacations` DISABLE KEYS */;
INSERT INTO `vacations` VALUES (1,'Isla San Telmo, Panama','The Panama Survival Expedition by Tom Williams. Learn to survive with your tribe on a remote archipelago. Skills, survival, and a story for life.','2026-12-01','2026-12-11',4500.00,'panama_exp.jpg','https://www.desertislandsurvival.com/adventures/panama-survival-adventure-261124/','Survival'),(2,'Baa Atoll, Maldives','The Maldives Survival Expedition. From castaway survival to 5-star celebration. Experience the Maldives raw and untouched.','2026-12-08','2026-12-18',4980.00,'maldives_exp.jpg','https://www.desertislandsurvival.com/adventures/maldives-survival-adventure-261208/','Survival'),(3,'Haapai, Tonga','Castaway Adventure in Tonga. The world’s most remote castaway experience. Pristine reefs and Polynesian survival culture.','2026-07-06','2026-07-17',4980.00,'tonga_exp.jpg','https://www.desertislandsurvival.com/adventures/tonga-survival-adventure-260706/','Survival'),(4,'Palawan, Philippines','The Philippines Survival Expedition. Ten days on a private island in Palawan. You learn to survive, then you actually do it.','2026-11-26','2026-12-05',3300.00,'philippines_exp.jpg','https://www.desertislandsurvival.com/adventures/philippines-survival-adventure-261126/','Survival'),(5,'Madagascar: The Lost Continent','15-day journey through unique biodiversity. Discover lemurs and baobabs.','2026-05-09','2026-05-23',3312.50,'madagascar.jpg','https://www.explore.co.uk/holidays/madagascar-wildlife-tour','Wildlife'),(6,'Borneo Discovery','16 days exploring Sarawak and Sabah. Discover orangutans and tropical rainforests.','2026-06-14','2026-06-29',5087.50,'borneo.jpg','https://www.explore.co.uk/holidays/borneo-sarawak-and-sabah-discovery','Wildlife'),(7,'Ranthambore Tiger Safari','4-day wildlife extension focused on tiger spotting in Ranthambore National Park.','2026-10-01','2026-10-04',656.25,'india_wildlife.jpg','https://www.explore.co.uk/holidays/ranthambore-wildlife-extension','Wildlife'),(8,'Highlights of Costa Rica','8-day expedition through cloud forests and volcanic landscapes.','2026-05-23','2026-05-30',1368.75,'costa_rica.jpg','https://www.explore.co.uk/holidays/highlights-of-costa-rica','Wildlife'),(9,'Dalmatian Coast, Croatia','8-day luxury journey. Explore Dubrovnik, Hvar, and Split with private boat excursions and exclusive access to historic sites.','2026-05-10','2026-05-17',8995.00,'croatia_luxe.jpg','https://www.abercrombiekent.com/journeys/small-group-journeys/croatia-treasures-of-the-dalmatian-coast','High Society'),(10,'Netherlands & Belgium Cruise','9-day luxury river cruise. Experience the tulip season, private garden tours, and the artistic heritage of the Low Countries.','2026-05-03','2026-05-11',8995.00,'tulip_cruise.jpg','https://www.abercrombiekent.com/journeys/small-group-journeys/a-tulip-cruise-through-the-netherlands-and-belgium','High Society'),(11,'Machu Picchu, Peru','8-day private expedition. Journey through the Sacred Valley in luxury, ending with a deep exploration of the Inca citadel.','2026-06-02','2026-06-09',8795.00,'peru_luxe.jpg','https://www.abercrombiekent.com/journeys/small-group-journeys/peru-machu-picchu-and-the-sacred-valley','High Society'),(12,'Cultural Vietnam Tour','8-day culinary and cultural dive. From the bustling streets of Saigon to the serenity of Ha Long Bay with elite guides.','2026-09-17','2026-09-24',6995.00,'vietnam_luxe.jpg','https://www.abercrombiekent.com/journeys/small-group-journeys/vietnam-cultural-and-culinary-adventure','High Society'),(13,'Rome','Ethnical trip through the Roman steerts','2026-06-11','2026-06-13',2600.00,'1777184157716-188343275.jpg','http://localhost:4000/api/not-found','short trip');
/*!40000 ALTER TABLE `vacations` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-04-26 12:08:18
