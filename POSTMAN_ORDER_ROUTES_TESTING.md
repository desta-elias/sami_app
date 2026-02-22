# Order Control Routes - Postman Testing Guide

## 1. Authentication (First Step - Get JWT Token)

### Login to get access token:
- **Method:** POST
- **URL:** `http://localhost:3000/auth/login`
- **Headers:** `Content-Type: application/json`
- **Body (JSON):**
```
json
{
  "email": "user@example.com",
  "password": "your_password"
}
```

### Register new user (if needed):
- **Method:** POST
- **URL:** `http://localhost:3000/auth/register`
- **Headers:** `Content-Type: application/json`
- **Body (JSON):**
```
json
{
  "email": "user@example.com",
  "password": "your_password",
  "name": "John Doe"
}
```

---

## 2. Order Routes (All require JWT Auth)

### Create Order
- **Method:** POST
- **URL:** `http://localhost:3000/orders`
- **Headers:** 
  - `Content-Type: application/json`
  - `Authorization: Bearer YOUR_JWT_TOKEN`
- **Body (JSON):**
```
json
{
  "items": [
    {
      "foodId": 1,
      "quantity": 2
    },
    {
      "foodId": 3,
      "quantity": 1
    }
  ],
  "deliveryAddress": "123 Main Street, City",
  "notes": "Please ring the doorbell"
}
```

### Get My Orders
- **Method:** GET
- **URL:** `http://localhost:3000/orders/my-orders`
- **Headers:** `Authorization: Bearer YOUR_JWT_TOKEN`

### Get All Orders (Admin/Owner)
- **Method:** GET
- **URL:** `http://localhost:3000/orders`
- **Headers:** `Authorization: Bearer YOUR_JWT_TOKEN`

### Get Order By ID
- **Method:** GET
- **URL:** `http://localhost:3000/orders/1`
- **Headers:** `Authorization: Bearer YOUR_JWT_TOKEN`

### Update Order Status
- **Method:** PATCH
- **URL:** `http://localhost:3000/orders/1/status`
- **Headers:** 
  - `Content-Type: application/json`
  - `Authorization: Bearer YOUR_JWT_TOKEN`
- **Body (JSON):**
```
json
{
  "status": "received"
}
```

### Available Status Values:
```
json
{
  "status": "pending"
}
{
  "status": "received"
}
{
  "status": "in_preparation"
}
{
  "status": "completed"
}
{
  "status": "delivered"
}
{
  "status": "cancelled"
}
```

---

## Summary Table

| Endpoint | Method | Auth Required | JSON Body |
|----------|--------|---------------|-----------|
| `/auth/login` | POST | No | `{"email", "password"}` |
| `/auth/register` | POST | No | `{"email", "password", "name"}` |
| `/orders` | POST | Yes (JWT) | `{"items": [{"foodId", "quantity"}], "deliveryAddress", "notes"}` |
| `/orders/my-orders` | GET | Yes (JWT) | - |
| `/orders` | GET | Yes (JWT) | - |
| `/orders/:id` | GET | Yes (JWT) | - |
| `/orders/:id/status` | PATCH | Yes (JWT) | `{"status": "pending\|received\|in_preparation\|completed\|delivered\|cancelled"}` |

---

## Example Complete Test Flow

1. **Register/Login:** First get a JWT token from `/auth/login`
2. **Copy the token** from the response (look for `access_token` field)
3. **Create Order:** Use the token in Authorization header
4. **Update Status:** Use PATCH to change order status

Make sure your NestJS server is running on `http://localhost:3000` before testing in Postman!
