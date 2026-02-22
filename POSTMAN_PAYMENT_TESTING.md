# Payment API Postman Testing Guide

**Base URL:** `http://10.2.74.149:3000/api`

---

## 1. POST /api/payments/initiate - Initialize Payment

**URL:** `http://10.2.74.149:3000/api/payments/initiate`

**Method:** POST

**Headers:**
```
Content-Type: application/json
Authorization: Bearer <your_jwt_token>
```

**JSON Body:**
```
json
{
  "orderId": 1,
  "paymentMethod": "telebirr",
  "phoneNumber": "0912345678",
  "successUrl": "https://yourapp.com/payment/success",
  "failureUrl": "https://yourapp.com/payment/failure"
}
```

---

## 2. POST /api/payments/verify - Verify Payment

**URL:** `http://10.2.74.149:3000/api/payments/verify`

**Method:** POST

**Headers:**
```
Content-Type: application/json
Authorization: Bearer <your_jwt_token>
```

**JSON Body:**
```
json
{
  "orderId": 1,
  "transactionId": "TXN123456789",
  "otp": "123456"
}
```

---

## 3. POST /api/payments/callback/:provider - Handle Callbacks

**URL:** `http://10.2.74.149:3000/api/payments/callback/telebirr`

**Method:** POST

**Headers:**
```
Content-Type: application/json
```

**JSON Body (Telebirr):**
```
json
{
  "transactionId": "PAY123456",
  "providerTransactionId": "TEL123456789",
  "provider": "telebirr",
  "amount": 100.00,
  "status": "success",
  "message": "Payment completed successfully"
}
```

**JSON Body (CBE Birr):**
```
json
{
  "transactionId": "PAY123456",
  "providerTransactionId": "CBE123456789",
  "provider": "cbe_birr",
  "amount": 100.00,
  "status": "success"
}
```

**JSON Body (EthSwitch):**
```
json
{
  "transactionId": "PAY123456",
  "providerTransactionId": "ETH123456789",
  "provider": "ethswitch",
  "amount": 100.00,
  "status": "success"
}
```

---

## 4. GET /api/payments/order/:orderId - Get Payment by Order

**URL:** `http://10.2.74.149:3000/api/payments/order/1`

**Method:** GET

**Headers:**
```
Authorization: Bearer <your_jwt_token>
```

---

## 5. GET /api/payments/my-payments - User's Payment History

**URL:** `http://10.2.74.149:3000/api/payments/my-payments`

**Method:** GET

**Headers:**
```
Authorization: Bearer <your_jwt_token>
```

---

## 6. POST /api/payments/refund/:orderId - Process Refund

**URL:** `http://10.2.74.149:3000/api/payments/refund/1`

**Method:** POST

**Headers:**
```
Content-Type: application/json
Authorization: Bearer <your_jwt_token>
```

**JSON Body:**
```
json
{
  "reason": "Customer requested refund"
}
```

---

## Prerequisites - Create Order First

**URL:** `http://10.2.74.149:3000/api/orders`

**Method:** POST

**Headers:**
```
Content-Type: application/json
Authorization: Bearer <your_jwt_token>
```

**JSON Body:**
```
json
{
  "items": [
    {
      "foodId": 1,
      "quantity": 2
    }
  ],
  "deliveryAddress": "Addis Ababa, Ethiopia",
  "notes": "Please deliver to door"
}
```

---

## Login to Get JWT Token

**URL:** `http://10.2.74.149:3000/api/auth/login`

**Method:** POST

**Headers:**
```
Content-Type: application/json
```

**JSON Body:**
```
json
{
  "email": "user@example.com",
  "password": "yourpassword"
}
```

**Response will include:**
```
json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

Use this token in the Authorization header for protected routes.
