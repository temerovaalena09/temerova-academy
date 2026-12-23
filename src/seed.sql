CREATE TABLE departments (id int PRIMARY KEY, name text NOT NULL, city text);
INSERT INTO departments VALUES (1,'Аналитика','Москва'),(2,'Разработка','Казань'),(3,'Маркетинг','Пермь'),(4,'HR','Москва');
CREATE TABLE employees (id int PRIMARY KEY, name text NOT NULL, dept_id int REFERENCES departments(id),
 salary numeric(10,0), hired date, manager_id int REFERENCES employees(id), email text UNIQUE);
INSERT INTO employees VALUES
(1,'Анна',1,180000,'2021-03-15',NULL,'anna@shop.ru'),
(2,'Борис',2,220000,'2020-07-01',NULL,'boris@shop.ru'),
(3,'Вика',1,120000,'2023-02-10',1,'vika@shop.ru'),
(4,'Глеб',2,150000,'2022-11-21',2,NULL),
(5,'Дина',3,110000,'2024-01-09',1,'dina@shop.ru'),
(6,'Егор',2,150000,'2024-06-03',2,'egor@shop.ru'),
(7,'Жанна',NULL,90000,'2025-04-14',1,NULL);
CREATE TABLE customers (id int PRIMARY KEY, name text, city text);
INSERT INTO customers VALUES (1,'Ольга','Москва'),(2,'Павел','Казань'),(3,'Рита','Москва'),(4,'Семён','Уфа');
CREATE TABLE products (id int PRIMARY KEY, title text, category text, price numeric(10,2));
INSERT INTO products VALUES (1,'Ноутбук','техника',80000),(2,'Мышь','техника',1500),(3,'Блокнот','канцелярия',300),(4,'Ручка','канцелярия',100);
CREATE TABLE orders (id int PRIMARY KEY, customer_id int REFERENCES customers(id), created date, status text, amount numeric(10,2));
INSERT INTO orders VALUES (101,1,'2026-01-12','paid',81500),(102,2,'2026-01-25','paid',1800),(103,1,'2026-02-03','cancelled',300),
(104,3,'2026-02-17','paid',80000),(105,2,'2026-03-05','new',1500),(106,1,'2026-03-20','paid',700);
CREATE TABLE order_items (order_id int REFERENCES orders(id), product_id int REFERENCES products(id), qty int, PRIMARY KEY(order_id,product_id));
INSERT INTO order_items VALUES (101,1,1),(101,2,1),(102,2,1),(102,3,1),(103,3,1),(104,1,1),(105,2,1),(106,3,2),(106,4,1);
