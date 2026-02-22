# Food Management Routes

The base URL is `http://localhost:3000/api`

## Routes

| Method | Endpoint | Auth Required | Description |
|--------|----------|----------------|-------------|
| GET | `/food-management` | No | Get all foods |
| GET | `/food-management/:id` | No | Get food by ID |
| POST | `/food-management` | Yes (JWT) | Create new food |
| PATCH | `/food-management/:id` | Yes (JWT) | Update food |
| DELETE | `/food-management/:id` | Yes (JWT) | Delete food |

---

## Sample JSON Data

### 1. GET All Foods
```
GET http://localhost:3000/api/food-management
```

### 2. GET Food by ID
```
GET http://localhost:3000/api/food-management/1
```

### 3. POST Create Food
```
POST http://localhost:3000/api/food-management
Headers: 
  Content-Type: application/json
  Authorization: Bearer <jwt_token>

{
  "imageUrl": "https://example.com/pizza.jpg",
  "itemName": "Delicious Pizza",
  "price": 12.99,
  "type": "food",
  "category": "main",
  "aboutFood": "A mouth-watering pizza with fresh toppings and mozzarella cheese"
}
```

### 4. PATCH Update Food
```
PATCH http://localhost:3000/api/food-management/1
Headers: 
  Content-Type: application/json
  Authorization: Bearer <jwt_token>

{
  "price": 14.99,
  "aboutFood": "Updated description: Our classic pizza now with extra cheese!"
}
```

### 5. DELETE Food
```
DELETE http://localhost:3000/api/food-management/1
Headers: 
  Authorization: Bearer <jwt_token>
```

---

## Notes
- The `aboutFood` field is optional in both create and update operations
- To test POST, PATCH, DELETE, you need a JWT token from logging in as an admin/owner user
- Valid `type` values: "food", "drinks", "breakfast"
- Valid `category` values: "main", "salad", "soup", "donut"
