-- Nettoyage de l'ancienne table mal nommée
DROP TABLE IF EXISTS `categoery`;

-- Table miroir des catégories
CREATE TABLE IF NOT EXISTS `categories` (
                                            `id` BIGINT NOT NULL AUTO_INCREMENT,
                                            `code` VARCHAR(100) NOT NULL,
                                            `label` VARCHAR(150),
                                            `active` BOOLEAN NOT NULL DEFAULT TRUE,
                                            `is_system` BOOLEAN NOT NULL DEFAULT TRUE,
                                            PRIMARY KEY (`id`),
                                            UNIQUE KEY `uk_category_code` (`code`)
) ENGINE=InnoDB;

-- Table de jointure Groupe <-> Category
CREATE TABLE IF NOT EXISTS `group_categories` (
                                                  `group_id` BIGINT NOT NULL,
                                                  `category_id` BIGINT NOT NULL,
                                                  PRIMARY KEY (`group_id`, `category_id`),
                                                  KEY `idx_gc_group` (`group_id`),
                                                  KEY `idx_gc_category` (`category_id`),
                                                  CONSTRAINT `fk_gc_group`
                                                      FOREIGN KEY (`group_id`) REFERENCES `groupe`(`id`) ON DELETE CASCADE,
                                                  CONSTRAINT `fk_gc_category`
                                                      FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`) ON DELETE RESTRICT
) ENGINE=InnoDB;
