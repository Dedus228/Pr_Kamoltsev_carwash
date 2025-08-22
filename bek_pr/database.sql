CREATE TABLE Admin (
    admin_id SERIAL PRIMARY KEY,
    surname VARCHAR(50),
    name VARCHAR(50),
    middle_name VARCHAR(50),
    login VARCHAR(50),
    password VARCHAR(100)
);

CREATE TABLE Discount (
    discount_id SERIAL PRIMARY KEY,
    discount_conditions TEXT,
    discount_percentage DECIMAL(5,2)
);

CREATE TABLE Client (
    client_id SERIAL PRIMARY KEY,
    admin_id INTEGER REFERENCES Admin(admin_id),
    discount_id INTEGER REFERENCES Discount(discount_id),
    surname VARCHAR(50),
    name VARCHAR(50),
    middle_name VARCHAR(50),
    phone VARCHAR(20)
);

CREATE TABLE Car (
    car_id SERIAL PRIMARY KEY,
    client_id INTEGER REFERENCES Client(client_id),
    brand VARCHAR(50),
    model VARCHAR(50)
);

CREATE TABLE Box (
    box_number SERIAL PRIMARY KEY,
    box_status BOOLEAN,
    CONSTRAINT check_box_number_range CHECK (box_number BETWEEN 1 AND 4)
);

CREATE TABLE Cleaner (
    cleaner_id SERIAL PRIMARY KEY,
    admin_id INTEGER REFERENCES Admin(admin_id),
    box_number INTEGER REFERENCES Box(box_number),
    surname VARCHAR(50),
    name VARCHAR(50),
    middle_name VARCHAR(50)
);

CREATE TABLE Service (
    service_id SERIAL PRIMARY KEY,
    admin_id INTEGER REFERENCES Admin(admin_id),
    service_name VARCHAR(50),
    duration INTERVAL
);

CREATE TABLE Price_List (
    price_list_id SERIAL PRIMARY KEY,
    service_id INTEGER REFERENCES Service(service_id),
    price DECIMAL(10,2)
);

CREATE TABLE Orders (
    order_id SERIAL PRIMARY KEY,
    service_id INTEGER REFERENCES Service(service_id),
    client_id INTEGER REFERENCES Client(client_id),
    box_number INTEGER REFERENCES Box(box_number),
    order_date DATE,
    start_time TIME,
    end_time TIME,
    order_status BOOLEAN,
    place INTEGER
);

